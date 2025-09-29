# Blind 75 Practice - Spaced Repetition System

A modern web application to help you master the Blind 75 coding interview problems using spaced repetition techniques.

## Features

- **Spaced Repetition Algorithm**: Problems are scheduled based on your performance:
  - **Struggled**: Review daily
  - **Neutral**: Review weekly  
  - **Good**: Review bi-weekly
  - **Mastered**: Review monthly

- **Progress Tracking**: Visual progress bar showing mastery completion
- **Smart Scheduling**: Prioritizes problems that need review
- **Local Storage**: Your progress is saved locally in your browser
- **Modern UI**: Clean, responsive design with intuitive interface
- **Real-time Updates**: Progress and schedule update immediately

## How to Use

1. Open `index.html` in your web browser
2. Click "Get Random Problem" to start practicing
3. The problem will open in a new tab
4. After solving (or attempting), return to the main tab
5. Select how you felt about the problem:
   - 😰 **Struggled**: You had significant difficulty
   - 😐 **Neutral**: You needed some help but got through it
   - 😊 **Good**: You solved it with minor hints
   - 🎉 **Mastered**: You solved it independently

## Spaced Repetition Logic

The system uses scientifically-backed spaced repetition intervals:

- **Daily Review**: Problems you struggled with appear every day until you improve
- **Weekly Review**: Neutral problems are reviewed weekly
- **Bi-weekly Review**: Good problems are reviewed every two weeks
- **Monthly Review**: Mastered problems are reviewed monthly

The intervals increase slightly with each successful review to ensure long-term retention.

## Technical Details

- Built with TypeScript for type safety
- Uses localStorage for data persistence
- Responsive design works on desktop and mobile
- All 75 Blind problems included with direct links to NeetCode

## Getting Started

Simply open `index.html` in your browser and start practicing! No installation or setup required.

## Goal

Master all 75 problems by consistently marking them as "Mastered" - this means you can solve them independently without hints. The progress bar will show your completion percentage as you work through the problems.
