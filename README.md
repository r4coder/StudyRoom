# StudyRoom

Studyroom is a lightweight study planner for students who want to organize assignments, revision, and practice in one place. Add a task with a subject and due date, plan your day or week, and see how much you’ve completed.

## Features

| Feature | What it does |
| --- | --- |
| Task management | Add, edit, delete, complete, or reopen study tasks. |
| Subject filters | View all tasks or focus on a single subject, such as Mathematics or Computer Science. |
| Day and week views | Choose a date to see that day’s tasks or its Monday-to-Sunday week. |
| Progress tracking | See the completed task count and percentage for the current date range and subject filter. |
| Local saving | Keep tasks and completion status across visits when browser storage is available. |
| Responsive layout | Use the planner on a phone or desktop. |

## Run locally

1. Download or clone this repository. If you downloaded a ZIP, extract it first.
2. Open `index.html` in a modern web browser.

The planner runs offline. It uses plain HTML, CSS, and JavaScript and requires no installation or backend.

## Try it out

1. Add **Review quadratic equations** with **Mathematics** as the subject and today as the due date.
2. Open the **Day** view and filter by **Mathematics** to find the task.
3. Check off the task and watch the progress bar update.
4. Refresh the page to check that the task is still marked complete, then switch to **Week** to see the broader schedule.

## How it works

JavaScript stores each task as an object with an ID, title, subject, due date, and completion status. When you change the date, view, or subject, it filters the task list and recalculates progress. When you change a task, it saves the task array as JSON in `localStorage`. Tasks stay in the browser where they were created and can be cleared along with the browser’s site data.

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Defines the dashboard, schedule, task form, and progress bar. |
| [style.css](style.css) | Styles the interface and adapts the layout to smaller screens. |
| [script.js](script.js) | Handles task changes, date and subject filters, progress, and browser storage. |
