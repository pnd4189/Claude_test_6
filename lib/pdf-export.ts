import jsPDF from "jspdf";
import { Question } from "@/types";

// Export questions only (without answers)
export function exportQuestionsPDF(questions: Question[], title: string = "Quiz Questions"): void {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(20);
  doc.text(title, 105, 20, { align: "center" });

  doc.setFontSize(10);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, 28, {
    align: "center",
  });

  let yPos = 45;
  const pageHeight = doc.internal.pageSize.height;
  const margin = 20;
  const maxWidth = 170;

  questions.forEach((question, index) => {
    // Check if we need a new page
    if (yPos > pageHeight - 40) {
      doc.addPage();
      yPos = 20;
    }

    // Question number and text
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    const questionText = `${index + 1}. ${question.question}`;
    const questionLines = doc.splitTextToSize(questionText, maxWidth);
    doc.text(questionLines, margin, yPos);
    yPos += questionLines.length * 7;

    // Options for multiple choice
    if (question.type === "multiple-choice" && question.options) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      question.options.forEach((option, optIndex) => {
        const letter = String.fromCharCode(65 + optIndex); // A, B, C, D
        const optionText = `   ${letter}. ${option}`;
        const optionLines = doc.splitTextToSize(optionText, maxWidth);
        doc.text(optionLines, margin, yPos);
        yPos += optionLines.length * 6;
      });
    }

    // Answer space for short answer
    if (question.type === "short-answer") {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text("   Answer: _________________________________", margin, yPos);
      yPos += 10;
    }

    yPos += 10; // Space between questions
  });

  // Save the PDF
  doc.save(`${title.replace(/\s+/g, "_")}_Questions.pdf`);
}

// Export questions with answers
export function exportAnswersPDF(questions: Question[], title: string = "Quiz Answers"): void {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(20);
  doc.text(title, 105, 20, { align: "center" });

  doc.setFontSize(10);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, 28, {
    align: "center",
  });

  let yPos = 45;
  const pageHeight = doc.internal.pageSize.height;
  const margin = 20;
  const maxWidth = 170;

  questions.forEach((question, index) => {
    // Check if we need a new page
    if (yPos > pageHeight - 60) {
      doc.addPage();
      yPos = 20;
    }

    // Question number and text
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    const questionText = `${index + 1}. ${question.question}`;
    const questionLines = doc.splitTextToSize(questionText, maxWidth);
    doc.text(questionLines, margin, yPos);
    yPos += questionLines.length * 7;

    // Options for multiple choice (with correct answer highlighted)
    if (question.type === "multiple-choice" && question.options) {
      doc.setFontSize(11);
      question.options.forEach((option, optIndex) => {
        const letter = String.fromCharCode(65 + optIndex);
        const isCorrect = option === question.correctAnswer;

        if (isCorrect) {
          doc.setFont("helvetica", "bold");
          doc.setTextColor(0, 128, 0); // Green for correct
        } else {
          doc.setFont("helvetica", "normal");
          doc.setTextColor(0, 0, 0); // Black
        }

        const optionText = `   ${letter}. ${option}${isCorrect ? " ✓" : ""}`;
        const optionLines = doc.splitTextToSize(optionText, maxWidth);
        doc.text(optionLines, margin, yPos);
        yPos += optionLines.length * 6;
      });
      doc.setTextColor(0, 0, 0); // Reset color
    }

    // Correct answer for other types
    if (question.type !== "multiple-choice") {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(0, 128, 0);
      const answerText = `   Correct Answer: ${question.correctAnswer}`;
      const answerLines = doc.splitTextToSize(answerText, maxWidth);
      doc.text(answerLines, margin, yPos);
      yPos += answerLines.length * 6 + 3;
      doc.setTextColor(0, 0, 0);
    }

    // Explanation
    if (question.explanation) {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(10);
      doc.setTextColor(64, 64, 64);
      const explanationText = `   Explanation: ${question.explanation}`;
      const explanationLines = doc.splitTextToSize(explanationText, maxWidth);
      doc.text(explanationLines, margin, yPos);
      yPos += explanationLines.length * 5;
      doc.setTextColor(0, 0, 0);
    }

    yPos += 12; // Space between questions
  });

  // Save the PDF
  doc.save(`${title.replace(/\s+/g, "_")}_Answers.pdf`);
}
