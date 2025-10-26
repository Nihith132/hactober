"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { 
  Calendar, 
  Clock, 
  User, 
  FileText, 
  Upload, 
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  BookOpen,
  Award,
  X
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import api from "@/lib/api"

interface Assignment {
  id: string
  title: string
  course: string
  description: string
  dueDate: string
  daysLeft: number
  status: string
  progress: number
  points: number
  type: string
  instructions?: string
  teacher_name?: string
}

interface AssignmentDetailModalProps {
  assignment: Assignment | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmitSuccess?: () => void
}

export function AssignmentDetailModal({ 
  assignment, 
  open, 
  onOpenChange,
  onSubmitSuccess 
}: AssignmentDetailModalProps) {
  const { toast } = useToast()
  const [submitting, setSubmitting] = useState(false)
  const [submissionText, setSubmissionText] = useState("")
  const [submissionFile, setSubmissionFile] = useState<File | null>(null)
  const [showSubmissionForm, setShowSubmissionForm] = useState(false)

  if (!assignment) return null

  const isOverdue = assignment.daysLeft < 0
  const isUrgent = assignment.daysLeft <= 2 && assignment.daysLeft >= 0
  const isCompleted = assignment.status === "completed"

  const getStatusBadge = () => {
    if (isCompleted) {
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-primary/30 dark:text-primary-foreground">Completed</Badge>
    }
    if (isOverdue) {
      return <Badge className="bg-red-100 text-red-800 dark:bg-destructive/30 dark:text-destructive-foreground">Overdue</Badge>
    }
    if (isUrgent) {
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-500/30 dark:text-orange-300">Urgent</Badge>
    }
    return <Badge className="bg-green-100 text-green-800 dark:bg-green-500/30 dark:text-green-300">Active</Badge>
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSubmissionFile(e.target.files[0])
    }
  }

  const handleSubmit = async () => {
    if (!submissionText.trim() && !submissionFile) {
      toast({
        title: "Error",
        description: "Please provide either text content or upload a file",
        variant: "destructive"
      })
      return
    }

    setSubmitting(true)

    try {
      // In a real implementation, you'd upload the file first if present
      // For now, we'll just submit the text
      const payload = {
        assignment_id: assignment.id,
        text_content: submissionText.trim() || null,
        file_url: submissionFile ? `uploads/${submissionFile.name}` : null,
        comments: "Submitted via web interface"
      }

      await api.post('/assignments/submissions', payload)

      toast({
        title: "Success! 🎉",
        description: "Your assignment has been submitted successfully",
        variant: "default"
      })

      // Reset form
      setSubmissionText("")
      setSubmissionFile(null)
      setShowSubmissionForm(false)
      
      // Close modal and notify parent
      onOpenChange(false)
      if (onSubmitSuccess) {
        onSubmitSuccess()
      }

    } catch (error: any) {
      console.error('Error submitting assignment:', error)
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to submit assignment. Please try again.",
        variant: "destructive"
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <DialogTitle className="text-2xl mb-2">{assignment.title}</DialogTitle>
              <DialogDescription className="text-base">
                {assignment.course}
              </DialogDescription>
            </div>
            {getStatusBadge()}
          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Key Information Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
              <div className="p-2 rounded-lg bg-primary/10">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Due Date</p>
                <p className="font-semibold">{new Date(assignment.dueDate).toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric', 
                  year: 'numeric' 
                })}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
              <div className="p-2 rounded-lg bg-primary/10">
                <Clock className={`h-5 w-5 ${isOverdue ? 'text-red-600' : isUrgent ? 'text-orange-600' : 'text-primary'}`} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Time Left</p>
                <p className={`font-semibold ${isOverdue ? 'text-red-600' : isUrgent ? 'text-orange-600' : ''}`}>
                  {isOverdue 
                    ? `${Math.abs(assignment.daysLeft)} days overdue` 
                    : `${assignment.daysLeft} days`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
              <div className="p-2 rounded-lg bg-primary/10">
                <Award className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Points</p>
                <p className="font-semibold">{assignment.points} pts</p>
              </div>
            </div>
          </div>

          {assignment.teacher_name && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <User className="h-4 w-4" />
              <span>Assigned by: <span className="font-medium text-foreground">{assignment.teacher_name}</span></span>
            </div>
          )}

          <Separator />

          {/* Description */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <FileText className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-lg">Description</h3>
            </div>
            <p className="text-muted-foreground leading-relaxed">{assignment.description}</p>
          </div>

          {/* Instructions */}
          {assignment.instructions && (
            <>
              <Separator />
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <BookOpen className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold text-lg">Instructions</h3>
                </div>
                <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <p className="text-sm text-blue-900 dark:text-blue-100 whitespace-pre-wrap leading-relaxed">
                    {assignment.instructions}
                  </p>
                </div>
              </div>
            </>
          )}

          {/* Submission Section */}
          {!isCompleted && (
            <>
              <Separator />
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Send className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold text-lg">Your Submission</h3>
                  </div>
                  {!showSubmissionForm && (
                    <Button 
                      onClick={() => setShowSubmissionForm(true)}
                      disabled={isOverdue}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Attempt Assignment
                    </Button>
                  )}
                </div>

                {showSubmissionForm ? (
                  <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
                    {/* Text Submission */}
                    <div className="space-y-2">
                      <Label htmlFor="submission-text">
                        Your Answer / Solution
                        <span className="text-muted-foreground ml-1">(Optional if uploading file)</span>
                      </Label>
                      <Textarea
                        id="submission-text"
                        placeholder="Type your answer here... You can explain your solution, provide code, write essays, etc."
                        value={submissionText}
                        onChange={(e) => setSubmissionText(e.target.value)}
                        rows={8}
                        className="resize-none"
                      />
                      <p className="text-xs text-muted-foreground">
                        {submissionText.length} characters
                      </p>
                    </div>

                    {/* File Upload */}
                    <div className="space-y-2">
                      <Label htmlFor="submission-file">
                        Upload File
                        <span className="text-muted-foreground ml-1">(Optional)</span>
                      </Label>
                      <div className="flex items-center gap-2">
                        <Input
                          id="submission-file"
                          type="file"
                          onChange={handleFileChange}
                          className="cursor-pointer"
                          accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.zip"
                        />
                        {submissionFile && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSubmissionFile(null)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      {submissionFile && (
                        <p className="text-sm text-muted-foreground">
                          Selected: {submissionFile.name} ({(submissionFile.size / 1024).toFixed(2)} KB)
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Accepted formats: PDF, Word, Text, Images, ZIP (Max 10MB)
                      </p>
                    </div>

                    {/* Info */}
                    <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                      <div className="flex gap-2">
                        <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-blue-900 dark:text-blue-100">
                          Make sure to review your work before submitting. You can provide your answer as text, upload a file, or both.
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 justify-end">
                      <Button
                        variant="outline"
                        onClick={() => setShowSubmissionForm(false)}
                        disabled={submitting}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleSubmit}
                        disabled={submitting || (!submissionText.trim() && !submissionFile)}
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Submit Assignment
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 border-2 border-dashed rounded-lg">
                    <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                    <p className="text-muted-foreground">
                      {isOverdue 
                        ? "This assignment is overdue. Contact your teacher if you need an extension." 
                        : "Click 'Attempt Assignment' to submit your work"}
                    </p>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Completed Status */}
          {isCompleted && (
            <>
              <Separator />
              <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
                  <div>
                    <p className="font-medium text-green-900 dark:text-green-100">
                      Assignment Submitted
                    </p>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      Your work has been submitted and is being reviewed by your teacher.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
