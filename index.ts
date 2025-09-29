console.log('Script loading...');


interface Problem {
    id: number;
    url: string;
    name?: string;
}

interface ProblemProgress {
    id: number;
    status: ProblemStatus;
    lastReviewed: number;
    nextReview: number;
    reviewCount: number;
}

type ProblemStatus = 'bad' | 'neutral' | 'good' | 'mastered';

// Spaced repetition intervals (in milliseconds)
const REVIEW_INTERVALS = {
    bad: 24 * 60 * 60 * 1000,      // 1 day
    neutral: 7 * 24 * 60 * 60 * 1000,  // 1 week
    good: 14 * 24 * 60 * 60 * 1000,    // 2 weeks
    mastered: 30 * 24 * 60 * 60 * 1000 // 1 month
};

// Storage keys
const STORAGE_KEY = 'blind75_progress';
const PROBLEMS_KEY = 'blind75_problems';

// Problem progress tracking
const problemProgress = new Map<number, ProblemProgress>();
const availableProblems = new Map<number, Problem>();
const scheduledProblems = new Map<number, ProblemProgress>();

// Type guard for Problem interface
function isProblem(value: any): value is Problem {
    return value && typeof value === 'object' && 'id' in value && 'url' in value;
}

// Local storage functions
function saveProgress(): void {
    const progressData = Array.from(problemProgress.entries());
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progressData));
}

function loadProgress(): void {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        try {
            const progressData = JSON.parse(saved);
            problemProgress.clear();
            progressData.forEach(([id, progress]: [number, ProblemProgress]) => {
                problemProgress.set(id, progress);
            });
        } catch (error) {
            console.error('Error loading progress:', error);
        }
    }
}

function saveProblems(): void {
    const problemsData = Array.from(availableProblems.entries());
    localStorage.setItem(PROBLEMS_KEY, JSON.stringify(problemsData));
}

function loadProblems(): void {
    const saved = localStorage.getItem(PROBLEMS_KEY);
    if (saved) {
        try {
            const problemsData = JSON.parse(saved);
            availableProblems.clear();
            problemsData.forEach(([id, problem]: [number, Problem]) => {
                availableProblems.set(id, problem);
            });
        } catch (error) {
            console.error('Error loading problems:', error);
        }
    }
}

// Update scheduled problems based on current time
function updateScheduledProblems(): void {
    scheduledProblems.clear();
    const now = Date.now();
    
    problemProgress.forEach((progress) => {
        // Include problems that are due now OR coming up soon (within next 7 days)
        if (progress.nextReview <= now + (7 * 24 * 60 * 60 * 1000)) {
            scheduledProblems.set(progress.id, progress);
        }
    });
    console.log(`Found ${scheduledProblems.size} scheduled problems`);
}

// Get next review time for a status
function getNextReviewTime(status: ProblemStatus, reviewCount: number = 0): number {
    const baseInterval = REVIEW_INTERVALS[status];
    // Increase interval slightly with each successful review
    const multiplier = Math.pow(1.2, reviewCount);
    return Date.now() + (baseInterval * multiplier);
}

// Initialize the main problem map
const initialProblems = [
    { id: 0, url: "https://neetcode.io/problems/duplicate-integer?list=blind75", name: "Duplicate Integer" },
    { id: 1, url: "https://neetcode.io/problems/is-anagram?list=blind75", name: "Is Anagram" },
    { id: 2, url: "https://neetcode.io/problems/two-integer-sum?list=blind75", name: "Two Sum" },
    { id: 3, url: "https://neetcode.io/problems/anagram-groups?list=blind75", name: "Group Anagrams" },
    { id: 4, url: "https://neetcode.io/problems/top-k-elements-in-list?list=blind75", name: "Top K Elements" },
    { id: 5, url: "https://neetcode.io/problems/string-encode-and-decode?list=blind75", name: "Encode/Decode Strings" },
    { id: 6, url: "https://neetcode.io/problems/products-of-array-discluding-self?list=blind75", name: "Product of Array Except Self" },
    { id: 7, url: "https://neetcode.io/problems/longest-consecutive-sequence?list=blind75", name: "Longest Consecutive Sequence" },
    { id: 8, url: "https://neetcode.io/problems/is-palindrome?list=blind75", name: "Valid Palindrome" },
    { id: 9, url: "https://neetcode.io/problems/three-integer-sum?list=blind75", name: "3Sum" },
    { id: 10, url: "https://neetcode.io/problems/max-water-container?list=blind75", name: "Container With Most Water" },
    { id: 11, url: "https://neetcode.io/problems/buy-and-sell-crypto?list=blind75", name: "Best Time to Buy and Sell Stock" },
    { id: 12, url: "https://neetcode.io/problems/longest-substring-without-duplicates?list=blind75", name: "Longest Substring Without Repeating Characters" },
    { id: 13, url: "https://neetcode.io/problems/longest-repeating-substring-with-replacement?list=blind75", name: "Longest Repeating Character Replacement" },
    { id: 14, url: "https://neetcode.io/problems/minimum-window-with-characters?list=blind75", name: "Minimum Window Substring" },
    { id: 15, url: "https://neetcode.io/problems/validate-parentheses?list=blind75", name: "Valid Parentheses" },
    { id: 16, url: "https://neetcode.io/problems/find-minimum-in-rotated-sorted-array?list=blind75", name: "Find Minimum in Rotated Sorted Array" },
    { id: 17, url: "https://neetcode.io/problems/find-target-in-rotated-sorted-array?list=blind75", name: "Search in Rotated Sorted Array" },
    { id: 18, url: "https://neetcode.io/problems/reverse-a-linked-list?list=blind75", name: "Reverse Linked List" },
    { id: 19, url: "https://neetcode.io/problems/merge-two-sorted-linked-lists?list=blind75", name: "Merge Two Sorted Lists" },
    { id: 20, url: "https://neetcode.io/problems/linked-list-cycle-detection?list=blind75", name: "Linked List Cycle" },
    { id: 21, url: "https://neetcode.io/problems/reorder-linked-list?list=blind75", name: "Reorder List" },
    { id: 22, url: "https://neetcode.io/problems/remove-node-from-end-of-linked-list?list=blind75", name: "Remove Nth Node From End of List" },
    { id: 23, url: "https://neetcode.io/problems/merge-k-sorted-linked-lists?list=blind75", name: "Merge k Sorted Lists" },
    { id: 24, url: "https://neetcode.io/problems/invert-a-binary-tree?list=blind75", name: "Invert Binary Tree" },
    { id: 25, url: "https://neetcode.io/problems/depth-of-binary-tree?list=blind75", name: "Maximum Depth of Binary Tree" },
    { id: 26, url: "https://neetcode.io/problems/same-binary-tree?list=blind75", name: "Same Tree" },
    { id: 27, url: "https://neetcode.io/problems/subtree-of-a-binary-tree?list=blind75", name: "Subtree of Another Tree" },
    { id: 28, url: "https://neetcode.io/problems/lowest-common-ancestor-in-binary-search-tree?list=blind75", name: "Lowest Common Ancestor of BST" },
    { id: 29, url: "https://neetcode.io/problems/level-order-traversal-of-binary-tree?list=blind75", name: "Binary Tree Level Order Traversal" },
    { id: 30, url: "https://neetcode.io/problems/valid-binary-search-tree?list=blind75", name: "Validate Binary Search Tree" },
    { id: 31, url: "https://neetcode.io/problems/kth-smallest-integer-in-bst?list=blind75", name: "Kth Smallest Element in BST" },
    { id: 32, url: "https://neetcode.io/problems/binary-tree-from-preorder-and-inorder-traversal?list=blind75", name: "Construct Binary Tree from Preorder and Inorder Traversal" },
    { id: 33, url: "https://neetcode.io/problems/binary-tree-maximum-path-sum?list=blind75", name: "Binary Tree Maximum Path Sum" },
    { id: 34, url: "https://neetcode.io/problems/serialize-and-deserialize-binary-tree?list=blind75", name: "Serialize and Deserialize Binary Tree" },
    { id: 35, url: "https://neetcode.io/problems/find-median-in-a-data-stream?list=blind75", name: "Find Median from Data Stream" },
    { id: 36, url: "https://neetcode.io/problems/combination-target-sum?list=blind75", name: "Combination Sum" },
    { id: 37, url: "https://neetcode.io/problems/search-for-word?list=blind75", name: "Word Search" },
    { id: 38, url: "https://neetcode.io/problems/implement-prefix-tree?list=blind75", name: "Implement Trie" },
    { id: 39, url: "https://neetcode.io/problems/design-word-search-data-structure?list=blind75", name: "Design Add and Search Words Data Structure" },
    { id: 40, url: "https://neetcode.io/problems/search-for-word-ii?list=blind75", name: "Word Search II" },
    { id: 41, url: "https://neetcode.io/problems/count-number-of-islands?list=blind75", name: "Number of Islands" },
    { id: 42, url: "https://neetcode.io/problems/clone-graph?list=blind75", name: "Clone Graph" },
    { id: 43, url: "https://neetcode.io/problems/pacific-atlantic-water-flow?list=blind75", name: "Pacific Atlantic Water Flow" },
    { id: 44, url: "https://neetcode.io/problems/course-schedule?list=blind75", name: "Course Schedule" },
    { id: 45, url: "https://neetcode.io/problems/valid-tree?list=blind75", name: "Graph Valid Tree" },
    { id: 46, url: "https://neetcode.io/problems/count-connected-components?list=blind75", name: "Number of Connected Components" },
    { id: 47, url: "https://neetcode.io/problems/foreign-dictionary?list=blind75", name: "Alien Dictionary" },
    { id: 48, url: "https://neetcode.io/problems/climbing-stairs?list=blind75", name: "Climbing Stairs" },
    { id: 49, url: "https://neetcode.io/problems/house-robber?list=blind75", name: "House Robber" },
    { id: 50, url: "https://neetcode.io/problems/house-robber-ii?list=blind75", name: "House Robber II" },
    { id: 51, url: "https://neetcode.io/problems/longest-palindromic-substring?list=blind75", name: "Longest Palindromic Substring" },
    { id: 52, url: "https://neetcode.io/problems/palindromic-substrings?list=blind75", name: "Palindromic Substrings" },
    { id: 53, url: "https://neetcode.io/problems/decode-ways?list=blind75", name: "Decode Ways" },
    { id: 54, url: "https://neetcode.io/problems/coin-change?list=blind75", name: "Coin Change" },
    { id: 55, url: "https://neetcode.io/problems/maximum-product-subarray?list=blind75", name: "Maximum Product Subarray" },
    { id: 56, url: "https://neetcode.io/problems/word-break?list=blind75", name: "Word Break" },
    { id: 57, url: "https://neetcode.io/problems/longest-increasing-subsequence?list=blind75", name: "Longest Increasing Subsequence" },
    { id: 58, url: "https://neetcode.io/problems/count-paths?list=blind75", name: "Unique Paths" },
    { id: 59, url: "https://neetcode.io/problems/longest-common-subsequence?list=blind75", name: "Longest Common Subsequence" },
    { id: 60, url: "https://neetcode.io/problems/maximum-subarray?list=blind75", name: "Maximum Subarray" },
    { id: 61, url: "https://neetcode.io/problems/jump-game?list=blind75", name: "Jump Game" },
    { id: 62, url: "https://neetcode.io/problems/insert-new-interval?list=blind75", name: "Insert Interval" },
    { id: 63, url: "https://neetcode.io/problems/merge-intervals?list=blind75", name: "Merge Intervals" },
    { id: 64, url: "https://neetcode.io/problems/non-overlapping-intervals?list=blind75", name: "Non-overlapping Intervals" },
    { id: 65, url: "https://neetcode.io/problems/meeting-schedule?list=blind75", name: "Meeting Rooms" },
    { id: 66, url: "https://neetcode.io/problems/meeting-schedule-ii?list=blind75", name: "Meeting Rooms II" },
    { id: 67, url: "https://neetcode.io/problems/rotate-matrix?list=blind75", name: "Rotate Image" },
    { id: 68, url: "https://neetcode.io/problems/spiral-matrix?list=blind75", name: "Spiral Matrix" },
    { id: 69, url: "https://neetcode.io/problems/set-matrix-zeroes?list=blind75", name: "Set Matrix Zeroes" },
    { id: 70, url: "https://neetcode.io/problems/set-zeroes-in-matrix?list=blind75", name: "Set Matrix Zeroes" },
    { id: 71, url: "https://neetcode.io/problems/number-of-one-bits?list=blind75", name: "Number of 1 Bits" },
    { id: 72, url: "https://neetcode.io/problems/counting-bits?list=blind75", name: "Counting Bits" },
    { id: 73, url: "https://neetcode.io/problems/reverse-bits?list=blind75", name: "Reverse Bits" },
    { id: 74, url: "https://neetcode.io/problems/missing-number?list=blind75", name: "Missing Number" }
];

// Initialize the main problem map with all problems
function initializeProblems(): void {
    availableProblems.clear();
    initialProblems.forEach(problem => {
        availableProblems.set(problem.id, problem);
    });
}

// Function to update problem status
function updateProblemStatus(problemId: number, status: ProblemStatus): void {
    const now = Date.now();
    const existingProgress = problemProgress.get(problemId);
    const nextReview = getNextReviewTime(status, existingProgress?.reviewCount || 0);
    
    const progress: ProblemProgress = {
        id: problemId,
        status,
        lastReviewed: now,
        nextReview: nextReview,
        reviewCount: (existingProgress?.reviewCount || 0) + 1
    };
    
    problemProgress.set(problemId, progress);
    saveProgress();
    
    console.log(`Updated problem ${problemId} to status: ${status}`);
    console.log(`Next review scheduled for: ${new Date(nextReview).toLocaleString()}`);
    
    // Update UI
    updateProgressDisplay();
    updateScheduleDisplay();
}

// Function to reset all progress
function resetProgress(): void {
    if (confirm('Are you sure you want to reset all progress? This action cannot be undone.')) {
        
        problemProgress.clear();
        scheduledProblems.clear();
        localStorage.removeItem(STORAGE_KEY);
        
        // Update UI
        updateProgressDisplay();
        updateScheduleDisplay();
        
        // Show success message
        const successDiv = document.createElement('div');
        successDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #166088;
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
            z-index: 1001;
            max-width: 300px;
            font-weight: 500;
        `;
        successDiv.textContent = 'Progress reset successfully! Fresh start ahead. 🚀';
        document.body.appendChild(successDiv);
        
        // Remove after 3 seconds
        setTimeout(() => {
            document.body.removeChild(successDiv);
        }, 3000);
        
        console.log('All progress has been reset');
    }
}

// Get a random problem for practice
function getRandomProblem(): Problem | null {
    updateScheduledProblems();
    
    // First, try to get a scheduled problem
    if (scheduledProblems.size > 0) {
        const scheduledIds = Array.from(scheduledProblems.keys());
        const randomId = scheduledIds[Math.floor(Math.random() * scheduledIds.length)];
        return availableProblems.get(randomId) || null;
    }
    
    // If no scheduled problems, get from available problems
    const availableIds = Array.from(availableProblems.keys()).filter(id => 
        !problemProgress.has(id) || problemProgress.get(id)!.nextReview <= Date.now()
    );
    
    if (availableIds.length === 0) {
        return null;
    }
    
    const randomId = availableIds[Math.floor(Math.random() * availableIds.length)];
    return availableProblems.get(randomId) || null;
}

// Update progress display
function updateProgressDisplay(): void {
    const totalProblems = availableProblems.size;
    const masteredCount = Array.from(problemProgress.values()).filter(p => p.status === 'mastered').length;
    const goodCount = Array.from(problemProgress.values()).filter(p => p.status === 'good').length;
    const neutralCount = Array.from(problemProgress.values()).filter(p => p.status === 'neutral').length;
    const badCount = Array.from(problemProgress.values()).filter(p => p.status === 'bad').length;
    
    // Update progress bar
    const progressPercentage = (masteredCount / totalProblems) * 100;
    const progressFill = document.getElementById('progressFill') as HTMLElement;
    const progressText = document.getElementById('progressText') as HTMLElement;
    
    if (progressFill) {
        progressFill.style.width = `${progressPercentage}%`;
    }
    
    if (progressText) {
        progressText.textContent = `${masteredCount}/${totalProblems} mastered`;
    }
    
    // Update stat counts
    const masteredCountEl = document.getElementById('masteredCount') as HTMLElement;
    const goodCountEl = document.getElementById('goodCount') as HTMLElement;
    const neutralCountEl = document.getElementById('neutralCount') as HTMLElement;
    const badCountEl = document.getElementById('badCount') as HTMLElement;
    
    if (masteredCountEl) masteredCountEl.textContent = masteredCount.toString();
    if (goodCountEl) goodCountEl.textContent = goodCount.toString();
    if (neutralCountEl) neutralCountEl.textContent = neutralCount.toString();
    if (badCountEl) badCountEl.textContent = badCount.toString();
}

// Update schedule display
function updateScheduleDisplay(): void {
    const scheduleList = document.getElementById('scheduleList') as HTMLElement;
    if (!scheduleList) return;
    
    updateScheduledProblems();
    
    console.log(`Total problems in progress: ${problemProgress.size}`);
    console.log(`Scheduled problems: ${scheduledProblems.size}`);
    
    if (scheduledProblems.size === 0) {
        if (problemProgress.size === 0) {
            scheduleList.innerHTML = '<p class="no-schedule">No problems scheduled yet. Start practicing!</p>';
        } else {
            // Show all problems with their next review times (no limit)
            const allProblems = Array.from(problemProgress.values())
                .sort((a, b) => a.nextReview - b.nextReview)
                .map(progress => {
                    const problem = availableProblems.get(progress.id);
                    if (!problem) return '';
                    
                    const timeUntil = progress.nextReview - Date.now();
                    const days = Math.ceil(timeUntil / (24 * 60 * 60 * 1000));
                    const timeText = days <= 0 ? 'Now' : 
                                   days === 1 ? 'Tomorrow' :
                                   days < 7 ? `${days} days` :
                                   days < 30 ? `${Math.ceil(days / 7)} weeks` :
                                   `${Math.ceil(days / 30)} months`;
                    
                    return `
                        <div class="schedule-item ${progress.status}" data-problem-id="${progress.id}">
                            <span class="schedule-problem">${problem.name || `Problem ${progress.id}`}</span>
                            <span class="schedule-time">${timeText}</span>
                        </div>
                    `;
                })
                .join('');
            
            scheduleList.innerHTML = allProblems || '<p class="no-schedule">No problems scheduled yet. Start practicing!</p>';
        }
        return;
    }
    
    const scheduleItems = Array.from(scheduledProblems.values())
        .sort((a, b) => a.nextReview - b.nextReview)
        .map(progress => {
            const problem = availableProblems.get(progress.id);
            if (!problem) return '';
            
            const timeUntil = progress.nextReview - Date.now();
            const days = Math.ceil(timeUntil / (24 * 60 * 60 * 1000));
            const timeText = days <= 0 ? 'Now' : 
                           days === 1 ? 'Tomorrow' :
                           days < 7 ? `${days} days` :
                           days < 30 ? `${Math.ceil(days / 7)} weeks` :
                           `${Math.ceil(days / 30)} months`;
            
            return `
                <div class="schedule-item ${progress.status}" data-problem-id="${progress.id}">
                    <span class="schedule-problem">${problem.name || `Problem ${progress.id}`}</span>
                    <span class="schedule-time">${timeText}</span>
                </div>
            `;
        })
        .join('');
    
    scheduleList.innerHTML = scheduleItems;
}

// Format time for display
function formatTimeUntilReview(nextReview: number): string {
    const timeUntil = nextReview - Date.now();
    const days = Math.ceil(timeUntil / (24 * 60 * 60 * 1000));
    
    if (days <= 0) return 'Now';
    if (days === 1) return 'Tomorrow';
    if (days < 7) return `${days} days`;
    if (days < 30) return `${Math.ceil(days / 7)} weeks`;
    return `${Math.ceil(days / 30)} months`;
}

// Global variable to track current problem
let currentProblem: Problem | null = null;

// Initialize the application
function initializeApp(): void {
    // Load saved data
    loadProgress();
    loadProblems();
    
    // If no problems loaded, initialize them
    if (availableProblems.size === 0) {
        initializeProblems();
        saveProblems();
    }
    
    // Update displays
    updateProgressDisplay();
    updateScheduleDisplay();
    
    // Set up event listeners
    setupEventListeners();
}

// Set up event listeners
function setupEventListeners(): void {
    // Random problem button
    const randomBtn = document.getElementById("randomBtn");
    if (randomBtn) {
        randomBtn.addEventListener("click", handleRandomProblemClick);
    }
    
    // Reset progress button
    const resetBtn = document.getElementById("resetBtn");
    if (resetBtn) {
        resetBtn.addEventListener("click", resetProgress);
    }
    
    // Difficulty modal buttons
    const difficultyButtons = document.querySelectorAll('.difficulty-btn');
    difficultyButtons.forEach(btn => {
        btn.addEventListener('click', handleDifficultySelection);
    });
    
    // Modal close on background click
    const modal = document.getElementById('difficultyModal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                hideDifficultyModal();
            }
        });
    }
    
    // Schedule items click handler (delegated event listener)
    const scheduleList = document.getElementById('scheduleList');
    if (scheduleList) {
        scheduleList.addEventListener('click', handleScheduleItemClick);
    }
}

// Handle schedule item click
function handleScheduleItemClick(e: Event): void {
    const target = e.target as HTMLElement;
    const scheduleItem = target.closest('.schedule-item') as HTMLElement;
    
    if (!scheduleItem) return;
    
    const problemId = parseInt(scheduleItem.dataset.problemId || '');
    if (isNaN(problemId)) return;
    
    const problem = availableProblems.get(problemId);
    if (!problem) return;
    
    
    currentProblem = problem;
    
    // Open the problem in a new tab
    const a = document.createElement('a');
    a.href = problem.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    // Show difficulty modal after a short delay
    setTimeout(() => {
        showDifficultyModal();
    }, 1000);
}

// Handle random problem button click
function handleRandomProblemClick(e: Event): void {
    e.preventDefault();
    
    
    const problem = getRandomProblem();
    if (!problem) {
        alert("🎉 Congratulations! You've mastered all problems or there are no problems available for review right now.");
        return;
    }
    
    currentProblem = problem;
    
    // Open the problem in a new tab
    const a = document.createElement('a');
    a.href = problem.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    // Show difficulty modal after a short delay
    setTimeout(() => {
        showDifficultyModal();
    }, 1000);
}

// Show difficulty modal
function showDifficultyModal(): void {
    const modal = document.getElementById('difficultyModal');
    if (modal) {
        modal.classList.add('show');
    }
}

// Hide difficulty modal
function hideDifficultyModal(): void {
    const modal = document.getElementById('difficultyModal');
    if (modal) {
        modal.classList.remove('show');
    }
}

// Handle difficulty selection
function handleDifficultySelection(e: Event): void {
    const target = e.target as HTMLElement;
    const button = target.closest('.difficulty-btn') as HTMLElement;
    
    if (!button || !currentProblem) return;
    
    const status = button.dataset.status as ProblemStatus;
    if (!status) return;
    
    
    // Update problem status
    updateProblemStatus(currentProblem.id, status);
    
    // Hide modal
    hideDifficultyModal();
    
    // Show success message
    const messages = {
        bad: "Don't worry! This problem will be reviewed daily to help you improve. 💪",
        neutral: "Good effort! This problem will be reviewed weekly. 📚",
        good: "Great job! This problem will be reviewed bi-weekly. 🌟",
        mastered: "Excellent! You've mastered this problem. It will be reviewed monthly. 🎉"
    };
    
    // Create a temporary success message
    const successDiv = document.createElement('div');
    successDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #166088;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        z-index: 1001;
        max-width: 300px;
        font-weight: 500;
    `;
    successDiv.textContent = messages[status];
    document.body.appendChild(successDiv);
    
    // Remove after 3 seconds
    setTimeout(() => {
        document.body.removeChild(successDiv);
    }, 3000);
    
    currentProblem = null;
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeApp);
