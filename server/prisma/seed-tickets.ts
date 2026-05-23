import prisma from "../src/lib/prisma"

const tickets = [
  { subject: "Cannot access my student portal", body: "Hi, I've been trying to log in to the student portal for the past two days but keep getting an error. Please help.", senderName: "Alice Johnson", senderEmail: "alice.johnson@uni.edu", category: "TECHNICAL_QUESTION", status: "OPEN" },
  { subject: "Refund request for dropped course", body: "I dropped MATH201 within the refund window last week. Could you please process the refund to my original payment method?", senderName: "Ben Carter", senderEmail: "b.carter@uni.edu", category: "REFUND_REQUEST", status: "OPEN" },
  { subject: "What is the deadline for course registration?", body: "I'm a new student and couldn't find the course registration deadline on the website. When is the last day I can enrol?", senderName: "Clara Lee", senderEmail: "clara.lee@uni.edu", category: "GENERAL_QUESTION", status: "RESOLVED" },
  { subject: "Password reset not working", body: "The password reset email never arrives even after multiple attempts. I have an assignment due soon and need access urgently.", senderName: "Daniel Kim", senderEmail: "d.kim@uni.edu", category: "TECHNICAL_QUESTION", status: "CLOSED" },
  { subject: "Request refund for duplicate payment", body: "It looks like my tuition fee was charged twice this semester. I have attached the bank statements. Please refund the duplicate charge.", senderName: "Eva Martinez", senderEmail: "eva.m@uni.edu", category: "REFUND_REQUEST", status: "RESOLVED" },
  { subject: "How do I apply for a scholarship?", body: "Could you point me to the scholarship application process? I'm interested in the merit-based award for international students.", senderName: "Frank Nguyen", senderEmail: "frank.n@uni.edu", category: "GENERAL_QUESTION", status: "OPEN" },
  { subject: "Video lectures not loading in Chrome", body: "All video content on the LMS shows a spinning loader and never plays. I've tried clearing the cache but the issue persists.", senderName: "Grace Patel", senderEmail: "grace.p@uni.edu", category: "TECHNICAL_QUESTION", status: "OPEN" },
  { subject: "Refund for cancelled summer program", body: "The summer intensive I enrolled in was cancelled by the department. I'd like a full refund of the programme fee I paid.", senderName: "Harry White", senderEmail: "h.white@uni.edu", category: "REFUND_REQUEST", status: "CLOSED" },
  { subject: "Library access hours over the holiday", body: "Are the main library and study rooms open during the winter break? I need to finish my thesis before the new year.", senderName: "Isla Brown", senderEmail: "isla.b@uni.edu", category: "GENERAL_QUESTION", status: "OPEN" },
  { subject: "2FA app not accepting my code", body: "After switching phones my authenticator codes are no longer accepted by the university login. I can't access any services.", senderName: "Jack Davis", senderEmail: "j.davis@uni.edu", category: "TECHNICAL_QUESTION", status: "RESOLVED" },
  { subject: "Partial refund for withdrawn elective", body: "I withdrew from my elective three weeks into the semester. Per the refund policy I should receive 50% back. Please advise.", senderName: "Katie Wilson", senderEmail: "katie.w@uni.edu", category: "REFUND_REQUEST", status: "OPEN" },
  { subject: "Is tutoring available for calculus?", body: "I'm struggling with Calculus II and wondered whether the university offers free peer tutoring or study groups for this course.", senderName: "Liam Moore", senderEmail: "liam.m@uni.edu", category: "GENERAL_QUESTION", status: "CLOSED" },
  { subject: "Grade submission portal error 500", body: "Every time I click 'Submit Grades' I receive an HTTP 500 error. This is blocking end-of-semester grading for my entire class.", senderName: "Mia Taylor", senderEmail: "mia.t@uni.edu", category: "TECHNICAL_QUESTION", status: "OPEN" },
  { subject: "Overpayment — please refund difference", body: "I paid $2,400 but my updated invoice shows only $2,100 is owed. Please refund the $300 difference at your earliest convenience.", senderName: "Noah Anderson", senderEmail: "noah.a@uni.edu", category: "REFUND_REQUEST", status: "RESOLVED" },
  { subject: "Where can I find my timetable?", body: "I registered for courses last week but can't find where to view my personal timetable. Could you walk me through it?", senderName: "Olivia Thomas", senderEmail: "olivia.t@uni.edu", category: "GENERAL_QUESTION", status: "OPEN" },
  { subject: "Email client not syncing with university account", body: "Outlook stopped syncing with my university email three days ago. I keep getting an authentication error when adding the account.", senderName: "Peter Jackson", senderEmail: "p.jackson@uni.edu", category: "TECHNICAL_QUESTION", status: "CLOSED" },
  { subject: "Refund request — medical withdrawal", body: "I had to withdraw from all courses this semester due to a medical emergency. I'm requesting a full tuition refund under the medical withdrawal policy.", senderName: "Quinn Harris", senderEmail: "quinn.h@uni.edu", category: "REFUND_REQUEST", status: "OPEN" },
  { subject: "Graduation ceremony date confirmation", body: "I'd like to confirm the date, time, and venue for the upcoming graduation ceremony so I can arrange travel for my family.", senderName: "Rachel Clark", senderEmail: "rachel.c@uni.edu", category: "GENERAL_QUESTION", status: "RESOLVED" },
  { subject: "Assignment submission keeps timing out", body: "Every time I try to submit my final project the page times out after a few seconds. The deadline is tomorrow — please help urgently.", senderName: "Sam Lewis", senderEmail: "s.lewis@uni.edu", category: "TECHNICAL_QUESTION", status: "OPEN" },
  { subject: "Fee refund after scholarship approval", body: "My scholarship was approved last week and covers 60% of my tuition. Could you process the corresponding refund to my account?", senderName: "Tina Robinson", senderEmail: "tina.r@uni.edu", category: "REFUND_REQUEST", status: "OPEN" },
] as const

async function run() {
  console.log("Inserting 20 dummy tickets…")
  await prisma.ticket.createMany({ data: tickets.map((t) => ({ ...t })) })
  console.log("Done.")
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
