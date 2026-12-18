# Learnly — simple English defense script

11 slides. Aim for about 7 minutes, including short pauses and the demo. Do not read every number in the tables. The domain status reflects the verified learnly.kz HTTPS cutover.

## Slide 1 — Introduction

Hello everyone. We are Adil, Nurdaulet, and Aibek. Our project is Learnly. It helps students turn their own lectures into practice questions. Today, we will explain the problem, show how the system works, demonstrate one main feature, and present our test results.

## Slide 2 — The problem

Students often read their notes many times but still forget important information. Their lectures, study plans, and AI chats are usually in different places. This makes studying harder. Learnly brings lecture material and practice together. Students can study their own content and save their progress. Our game characters make the experience more friendly and fun.

## Slide 3 — Research and feedback

We reviewed fifteen written interview records and one hundred and one complaints about a competing app. These helped us understand common study problems. We also checked activity in Learnly. Two accounts reached the question-answering stage, but this does not prove that we have many active users. Early feedback helped us improve answer choices and separate user accounts. Next, we need more real users and evidence that they will return and pay.

## Slide 4 — How the system works

The student adds lecture text through the website. Our server sends the text to Gemini, which creates practice questions. Each question can include a quote from the lecture. The server checks the source information and saves the questions and answers in our database. It also checks answers and manages rewards. Wikipedia and Open Library provide extra information and related books.

## Slide 5 — From a phone request to a release

We can start a development task from Telegram. The request creates a GitHub issue. Our AI workflow then plans the task, prepares code changes, and runs checks. A developer reviews the result before release. For example, our Tomorrow button went through this process. That task used four model calls. We have ten installed skills and three checked custom skills, although we have not proved every workflow from start to finish.

## Slide 6 — Quality checks

We test the API and check the website on desktop and mobile screens. We also test how the system handles problems with external services. During demo preparation, we found a bug: the server rejected answer feedback when it included a source quote. We added a test that showed the problem, fixed the response format, and checked it again. The live answer request then worked.

## Slide 7 — Demo: add a lecture

Now, let us show the main feature. A student adds a lecture and chooses the number of questions. Learnly supports several text and document formats. The student can save the question set and use it later. Here, we use a sample computing lecture. We prepared the saved set before the presentation, so we can focus on the study experience.

## Slide 8 — Demo: answer and learn

Here is a question about computer memory. The student chooses an answer and receives feedback. Learnly shows the correct answer, an explanation, and a quote from the lecture. The student can open the source and check it. This helps them understand their mistake. However, a source quote does not mean that AI is always correct. The student should still check important information.

## Slide 9 — Server and monitoring

Learnly runs on our paid HostLab server in Almaty. It stores user data and saved practice sessions. We monitor the service and send alerts to Telegram. In a controlled test, an alert reached the phone in twenty-eight seconds. We also tested restoring a backup on another computer. We currently use one server, so it remains a possible point of failure. Our website now works at learnly dot K Z with HTTPS. The certificate renews automatically.

## Slide 10 — Load testing

We tested seven load levels, from one thousand to one hundred thousand modeled daily users. All seven levels passed our final test, with no HTTP errors or browser test failures. The table shows response times. These are simulated daily activity levels, not one hundred thousand people using the website at the same moment. The tests were short, and external AI calls were disabled. Longer tests are still needed before making stronger claims about capacity.

## Slide 11 — Conclusion

Learnly connects a student's own lecture with practice, feedback, and saved progress. We have a working product, a reviewed development process, and tested alerts and backups. Our next steps are to bring in more real students, measure repeat use, and test whether they will pay. Thank you for listening. We are ready for your questions.
