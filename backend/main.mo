import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // -------------------- User Profile --------------------

  public type UserProfile = {
    name : Text;
    role : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // -------------------- Student Management --------------------

  public type Student = {
    studentId : Text;
    fullName : Text;
    _class : Text;
    section : Text;
    rollNumber : Nat;
    contactNumber : Text;
  };

  let students = Map.empty<Text, Student>();

  module StudentOrd {
    public func compareByNaturalOrder(student1 : Student, student2 : Student) : Order.Order {
      if (student1._class == student2._class) {
        if (student1.section == student2.section) {
          Nat.compare(student1.rollNumber, student2.rollNumber);
        } else {
          Text.compare(student1.section, student2.section);
        };
      } else {
        Text.compare(student1._class, student2._class);
      };
    };
  };

  // -------------------- Attendance --------------------

  public type Attendance = {
    studentId : Text;
    status : {
      #present;
      #absent;
    };
    checkInTimestamp : Time.Time;
    eventDate : Text;
  };

  let attendance = Map.empty<Text, Attendance>();

  module AttendanceOrd {
    public func compareByNaturalOrder(a1 : Attendance, a2 : Attendance) : Order.Order {
      Text.compare(a1.eventDate, a2.eventDate);
    };
  };

  // -------------------- Parent Registration --------------------

  public type ParentRegistration = {
    studentId : Text;
    parentName : Text;
    phoneNumber : Text;
    relationship : Text;
    numberOfGuests : Nat;
  };

  let parentRegistrations = Map.empty<Text, ParentRegistration>();

  module ParentRegistrationOrd {
    public func compareByNaturalOrder(p1 : ParentRegistration, p2 : ParentRegistration) : Order.Order {
      Text.compare(p1.parentName, p2.parentName);
    };
  };

  // -------------------- Dashboard & Reports --------------------

  public type DashboardStats = {
    totalStudents : Nat;
    totalPresent : Nat;
    totalAbsent : Nat;
    attendancePercentage : Float;
    totalParentsRegistered : Nat;
  };

  // -------------------- Helper --------------------

  func getRecordKey(studentId : Text, eventDate : Text) : Text {
    studentId # "##" # eventDate;
  };

  // -------------------- Student CRUD --------------------

  // Add or update a student (admin only)
  public shared ({ caller }) func addStudent(student : Student) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add students");
    };
    students.add(student.studentId, student);
  };

  // Bulk import students (admin only)
  public shared ({ caller }) func bulkImportStudents(newStudents : [Student]) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can bulk import students");
    };
    for (student in newStudents.vals()) {
      students.add(student.studentId, student);
    };
  };

  // Update a student (admin only)
  public shared ({ caller }) func updateStudent(student : Student) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update students");
    };
    students.add(student.studentId, student);
  };

  // Delete a student (admin only)
  public shared ({ caller }) func deleteStudent(studentId : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete students");
    };
    students.remove(studentId);
  };

  // Get all students sorted (staff and admin)
  public query ({ caller }) func getAllStudents() : async [Student] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can view students");
    };
    students.values().toArray().sort(StudentOrd.compareByNaturalOrder);
  };

  // Get a single student by ID (staff and admin)
  public query ({ caller }) func getStudent(studentId : Text) : async ?Student {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can view students");
    };
    students.get(studentId);
  };

  // Search students by class and section (staff and admin)
  public query ({ caller }) func searchStudents(_class : ?Text, section : ?Text) : async [Student] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can search students");
    };
    var results = students.values().toArray();

    switch (_class) {
      case (?c) { results := results.filter(func(s : Student) : Bool { s._class == c }) };
      case (null) {};
    };

    switch (section) {
      case (?sec) { results := results.filter(func(s : Student) : Bool { s.section == sec }) };
      case (null) {};
    };

    results.sort(StudentOrd.compareByNaturalOrder);
  };

  // -------------------- Attendance --------------------

  // Mark attendance (staff and admin)
  public shared ({ caller }) func markAttendance(studentId : Text, status : { #present; #absent }, eventDate : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can mark attendance");
    };
    let key = getRecordKey(studentId, eventDate);
    let record : Attendance = {
      studentId;
      status;
      checkInTimestamp = Time.now();
      eventDate;
    };
    attendance.add(key, record);
  };

  // Get attendance for a student and event (staff and admin)
  public query ({ caller }) func getAttendance(studentId : Text, eventDate : Text) : async ?Attendance {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can view attendance");
    };
    attendance.get(getRecordKey(studentId, eventDate));
  };

  // Get all attendance for a given event date (staff and admin)
  public query ({ caller }) func getAttendanceByDate(eventDate : Text) : async [Attendance] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can view attendance");
    };
    attendance.values().toArray().filter(
      func(a : Attendance) : Bool { a.eventDate == eventDate }
    ).sort(AttendanceOrd.compareByNaturalOrder);
  };

  // Delete an attendance record (admin only)
  public shared ({ caller }) func deleteAttendance(studentId : Text, eventDate : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete attendance records");
    };
    attendance.remove(getRecordKey(studentId, eventDate));
  };

  // -------------------- Parent Registration --------------------

  // Register a parent for an event (staff and admin)
  public shared ({ caller }) func registerParent(reg : ParentRegistration, eventDate : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can register parents");
    };
    parentRegistrations.add(getRecordKey(reg.studentId, eventDate), reg);
  };

  // Get parent registration for a student and event (staff and admin)
  public query ({ caller }) func getParentRegistration(studentId : Text, eventDate : Text) : async ?ParentRegistration {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can view parent registrations");
    };
    parentRegistrations.get(getRecordKey(studentId, eventDate));
  };

  // Get all parent registrations for an event date (staff and admin)
  public query ({ caller }) func getParentRegistrationsByDate(eventDate : Text) : async [ParentRegistration] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can view parent registrations");
    };
    // Filter by checking keys that contain the eventDate suffix
    let suffix = "##" # eventDate;
    parentRegistrations.entries().toArray().filter(
      func(entry : (Text, ParentRegistration)) : Bool {
        entry.0.endsWith(#text suffix);
      }
    ).map(func(entry : (Text, ParentRegistration)) : ParentRegistration { entry.1 })
    .sort(ParentRegistrationOrd.compareByNaturalOrder);
  };

  // Delete a parent registration (admin only)
  public shared ({ caller }) func deleteParentRegistration(studentId : Text, eventDate : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete parent registrations");
    };
    parentRegistrations.remove(getRecordKey(studentId, eventDate));
  };

  // -------------------- Dashboard & Reports --------------------

  // Calculate dashboard statistics (staff and admin)
  public query ({ caller }) func getDashboardStats(eventDate : Text) : async DashboardStats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can view dashboard stats");
    };
    let totalStudents = students.size();

    let dayAttendance = attendance.values().toArray().filter(
      func(a : Attendance) : Bool { a.eventDate == eventDate }
    );

    let totalPresent = dayAttendance.filter(
      func(a : Attendance) : Bool {
        switch (a.status) { case (#present) { true }; case (_) { false } };
      }
    ).size();

    let totalAbsent = dayAttendance.filter(
      func(a : Attendance) : Bool {
        switch (a.status) { case (#absent) { true }; case (_) { false } };
      }
    ).size();

    let attendancePercentage = if (totalStudents > 0) {
      (totalPresent * 100).toFloat() / totalStudents.toFloat();
    } else {
      0.0;
    };

    let suffix = "##" # eventDate;
    let totalParentsRegistered = parentRegistrations.entries().toArray().filter(
      func(entry : (Text, ParentRegistration)) : Bool {
        entry.0.endsWith(#text suffix);
      }
    ).size();

    {
      totalStudents;
      totalPresent;
      totalAbsent;
      attendancePercentage;
      totalParentsRegistered;
    };
  };

  // Export all attendance records (admin only)
  public query ({ caller }) func exportAttendanceReport() : async [Attendance] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can export attendance reports");
    };
    attendance.values().toArray();
  };
};
