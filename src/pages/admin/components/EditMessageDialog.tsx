/**
 * EditMessageDialog.tsx
 * 
 * Dialog for editing a message. Only the message owner or an admin can edit.
 * Called from MessageActions when a user has permission to edit.
 * 
 * PROPS:
 * - messageId: The ID of the message being edited
 * - currentBody: The current message text
 * - onSave: Callback when save is clicked with the new text
 * - onClose: Callback to close the dialog
 * - loading: Whether a save is in progress
 */

import { useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface EditMessageDialogProps {
  open: boolean;
  messageId: string;
  currentBody: string;
  onSave: (newBody: string) => void;
  onClose: () => void;
  loading?: boolean;
}

export function EditMessageDialog({
  open,
  messageId,
  currentBody,
  onSave,
  onClose,
  loading = false,
}: EditMessageDialogProps) {
  const [body, setBody] = useState(currentBody);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Message</DialogTitle>
          <DialogDescription>
            Modify your message. Changes will be visible to all conversation members.
          </DialogDescription>
        </DialogHeader>
        <div className="p-6 space-y-4">
          <Label className="text-sm font-medium">Message</Label>
          <Textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Type your message…"
            rows={4}
            className="mb-2"
            disabled={loading}
          />
          <p className="text-xs text-muted-foreground">
            {body.length} characters
          </p>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => {
              onSave(body.trim());
              onClose();
            }}
            disabled={loading || !body.trim()}
            className="bg-gold text-navy-deep hover:bg-gold-deep"
          >
            {loading ? <CheckCircle2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
