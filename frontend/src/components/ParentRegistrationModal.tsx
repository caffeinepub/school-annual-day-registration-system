import React, { useState } from 'react';
import { Student } from '../backend';
import { useRegisterParent } from '../hooks/useQueries';
import { getTodayDate } from '../lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CheckCircle2, Loader2 } from 'lucide-react';

interface ParentRegistrationModalProps {
  student: Student | null;
  open: boolean;
  onClose: () => void;
}

export default function ParentRegistrationModal({
  student,
  open,
  onClose,
}: ParentRegistrationModalProps) {
  const [parentName, setParentName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [relationship, setRelationship] = useState('');
  const [numberOfGuests, setNumberOfGuests] = useState('1');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const registerParent = useRegisterParent();
  const eventDate = getTodayDate();

  const handleClose = () => {
    setParentName('');
    setPhoneNumber('');
    setRelationship('');
    setNumberOfGuests('1');
    setSubmitted(false);
    setError('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    setError('');

    try {
      await registerParent.mutateAsync({
        reg: {
          studentId: student.studentId,
          parentName,
          phoneNumber,
          relationship,
          numberOfGuests: BigInt(parseInt(numberOfGuests, 10)),
        },
        eventDate,
      });
      setSubmitted(true);
    } catch (err: any) {
      setError(err?.message || 'Failed to register parent. Please try again.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-primary">Parent Registration</DialogTitle>
          <DialogDescription>
            Register parent/guardian for{' '}
            <span className="font-medium text-foreground">{student?.fullName}</span>
          </DialogDescription>
        </DialogHeader>

        {submitted ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <CheckCircle2 className="w-12 h-12 text-success" />
            <p className="font-medium text-lg">Registration Successful!</p>
            <p className="text-sm text-muted-foreground">
              Parent registered for {student?.fullName}
            </p>
            <Button onClick={handleClose} className="mt-2">
              Close
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="studentName">Student</Label>
              <Input id="studentName" value={student?.fullName || ''} disabled />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="parentName">Parent / Guardian Name *</Label>
              <Input
                id="parentName"
                placeholder="Full name"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phoneNumber">Phone Number *</Label>
              <Input
                id="phoneNumber"
                type="tel"
                placeholder="10-digit mobile number"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="relationship">Relationship *</Label>
              <Select value={relationship} onValueChange={setRelationship} required>
                <SelectTrigger id="relationship">
                  <SelectValue placeholder="Select relationship" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Father">Father</SelectItem>
                  <SelectItem value="Mother">Mother</SelectItem>
                  <SelectItem value="Guardian">Guardian</SelectItem>
                  <SelectItem value="Sibling">Sibling</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="guests">Number of Guests</Label>
              <Input
                id="guests"
                type="number"
                min="1"
                max="10"
                value={numberOfGuests}
                onChange={(e) => setNumberOfGuests(e.target.value)}
              />
            </div>

            {error && (
              <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">
                {error}
              </p>
            )}

            <div className="flex gap-2 pt-1">
              <Button type="button" variant="outline" onClick={handleClose} className="flex-1">
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={registerParent.isPending || !relationship}
              >
                {registerParent.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Registering...
                  </>
                ) : (
                  'Register'
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
