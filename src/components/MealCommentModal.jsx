'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from './ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from './ui/dialog';
import { Textarea } from './ui/textarea';

const MealCommentModal = ({ open, title, initialComment = '', saving = false, onClose, onSave }) => {
    const [comment, setComment] = useState(initialComment);

    return (
        <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
            <DialogContent className="max-w-md" showCloseButton={false}>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>Optional meal note</DialogDescription>
                </DialogHeader>

                <Textarea
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    className="min-h-28"
                    placeholder="Add a comment"
                />

                <DialogFooter>
                    <Button type="button" onClick={() => onSave(comment)} disabled={saving}>
                        Save
                    </Button>
                    <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
                        Cancel
                    </Button>
                </DialogFooter>

                <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="absolute right-3 top-3"
                    onClick={onClose}
                    aria-label="Close comment editor"
                >
                    <X size={16} />
                </Button>
            </DialogContent>
        </Dialog>
    );
};

export default MealCommentModal;
