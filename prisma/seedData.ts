/**
 * Seed data for Achiever — Personal Daily Learning & Internship Prep Platform.
 *
 * Includes:
 * - 36 pre-loaded basic/easy DSA problems (with a few scheduled for Day 1-4 revision)
 * - Full 28-day (Weeks 1-4) day-by-day roadmap with real LeetCode problems
 * - Week-level templates for Weeks 5-26 (Months 2-6)
 * - Full AI/ML syllabus checklist, 3 suggested projects, English speaking bank, and Profile checklist
 */

export interface SeedDsaProblemInput {
  leetcodeNum: number;
  title: string;
  link: string;
  topic: string;
  difficulty: "Easy" | "Medium" | "Hard";
  status?: "SOLVED" | "NEEDED_HINT";
  revisitOn?: string | null;
  revisitStage?: number;
  patternNote?: string;
}

const lc = (slug: string) => `https://leetcode.com/problems/${slug}/`;

// 36 basic/easy starting problems (non-overlapping with Days 1-28 roadmap).
// Four are flagged for early spaced-repetition revision on Days 1-4.
export const PRELOADED_DSA_PROBLEMS: SeedDsaProblemInput[] = [
  { leetcodeNum: 1929, title: "Concatenation of Array", link: lc("concatenation-of-array"), topic: "Arrays", difficulty: "Easy", patternNote: "Append array to itself in O(n) loop." },
  { leetcodeNum: 1920, title: "Build Array from Permutation", link: lc("build-array-from-permutation"), topic: "Arrays", difficulty: "Easy", patternNote: "ans[i] = nums[nums[i]]." },
  { leetcodeNum: 1480, title: "Running Sum of 1d Array", link: lc("running-sum-of-1d-array"), topic: "Arrays", difficulty: "Easy", patternNote: "Prefix sum in-place: nums[i] += nums[i-1]." },
  { leetcodeNum: 1470, title: "Shuffle the Array", link: lc("shuffle-the-array"), topic: "Arrays", difficulty: "Easy", patternNote: "Interleave index i and i+n." },
  { leetcodeNum: 1431, title: "Kids With the Greatest Number of Candies", link: lc("kids-with-the-greatest-number-of-candies"), topic: "Arrays", difficulty: "Easy", patternNote: "Find max first, then compare candy + extra >= max." },
  { leetcodeNum: 1512, title: "Number of Good Pairs", link: lc("number-of-good-pairs"), topic: "Arrays", difficulty: "Easy", patternNote: "Count frequencies; add freq[x] before incrementing." },
  { leetcodeNum: 1365, title: "How Many Numbers Are Smaller Than the Current Number", link: lc("how-many-numbers-are-smaller-than-the-current-number"), topic: "Arrays", difficulty: "Easy", patternNote: "Counting sort / prefix counts for 0..100." },
  { leetcodeNum: 1672, title: "Richest Customer Wealth", link: lc("richest-customer-wealth"), topic: "Arrays", difficulty: "Easy", patternNote: "Track max row sum across 2D grid." },
  { leetcodeNum: 1732, title: "Find the Highest Altitude", link: lc("find-the-highest-altitude"), topic: "Arrays", difficulty: "Easy", patternNote: "Prefix sum starting at 0; track max." },
  { leetcodeNum: 1295, title: "Find Numbers with Even Number of Digits", link: lc("find-numbers-with-even-number-of-digits"), topic: "Arrays", difficulty: "Easy", patternNote: "Divide by 10 to count digits." },
  { leetcodeNum: 1389, title: "Create Target Array in the Given Order", link: lc("create-target-array-in-the-given-order"), topic: "Arrays", difficulty: "Easy", patternNote: "Insert at index using vector::insert." },
  { leetcodeNum: 1773, title: "Count Items Matching a Rule", link: lc("count-items-matching-a-rule"), topic: "Arrays", difficulty: "Easy", patternNote: "Map ruleKey to column 0/1/2." },
  { leetcodeNum: 1832, title: "Check if the Sentence Is Pangram", link: lc("check-if-the-sentence-is-pangram"), topic: "Strings", difficulty: "Easy", patternNote: "26-bit mask or boolean array for a-z." },
  { leetcodeNum: 1572, title: "Matrix Diagonal Sum", link: lc("matrix-diagonal-sum"), topic: "Arrays", difficulty: "Easy", patternNote: "Sum mat[i][i] + mat[i][n-1-i]; subtract center if n is odd." },
  { leetcodeNum: 832, title: "Flipping an Image", link: lc("flipping-an-image"), topic: "Arrays", difficulty: "Easy", patternNote: "Reverse each row and XOR with 1." },
  { leetcodeNum: 867, title: "Transpose Matrix", link: lc("transpose-matrix"), topic: "Arrays", difficulty: "Easy", patternNote: "res[c][r] = matrix[r][c]." },
  { leetcodeNum: 1252, title: "Cells with Odd Values in a Matrix", link: lc("cells-with-odd-values-in-a-matrix"), topic: "Arrays", difficulty: "Easy", patternNote: "Count row and col increments separately." },
  { leetcodeNum: 66, title: "Plus One", link: lc("plus-one"), topic: "Arrays", difficulty: "Easy", status: "NEEDED_HINT", revisitOn: "2026-12-09", revisitStage: 1, patternNote: "Iterate right-to-left; handle 9 carry and all-9s edge case." },
  { leetcodeNum: 26, title: "Remove Duplicates from Sorted Array", link: lc("remove-duplicates-from-sorted-array"), topic: "Arrays", difficulty: "Easy", status: "NEEDED_HINT", revisitOn: "2026-12-09", revisitStage: 1, patternNote: "Slow/fast two pointers keeping unique write index." },
  { leetcodeNum: 27, title: "Remove Element", link: lc("remove-element"), topic: "Arrays", difficulty: "Easy", patternNote: "Overwrite non-val elements with write pointer." },
  { leetcodeNum: 35, title: "Search Insert Position", link: lc("search-insert-position"), topic: "Arrays", difficulty: "Easy", patternNote: "Lower-bound binary search; return left." },
  { leetcodeNum: 88, title: "Merge Sorted Array", link: lc("merge-sorted-array"), topic: "Arrays", difficulty: "Easy", status: "NEEDED_HINT", revisitOn: "2026-12-10", revisitStage: 1, patternNote: "Fill from the back (m+n-1) to avoid overwriting nums1." },
  { leetcodeNum: 136, title: "Single Number", link: lc("single-number"), topic: "Arrays", difficulty: "Easy", patternNote: "XOR all elements; pairs cancel to 0." },
  { leetcodeNum: 268, title: "Missing Number", link: lc("missing-number"), topic: "Arrays", difficulty: "Easy", patternNote: "XOR 0..n with array or Gauss sum n*(n+1)/2." },
  { leetcodeNum: 283, title: "Move Zeroes", link: lc("move-zeroes"), topic: "Arrays", difficulty: "Easy", patternNote: "Swap non-zero at i with slow pointer." },
  { leetcodeNum: 485, title: "Max Consecutive Ones", link: lc("max-consecutive-ones"), topic: "Arrays", difficulty: "Easy", patternNote: "Reset counter on 0, update max on 1." },
  { leetcodeNum: 169, title: "Majority Element", link: lc("majority-element"), topic: "Arrays", difficulty: "Easy", status: "NEEDED_HINT", revisitOn: "2026-12-11", revisitStage: 1, patternNote: "Boyer-Moore Voting Algorithm in O(1) space." },
  { leetcodeNum: 724, title: "Find Pivot Index", link: lc("find-pivot-index"), topic: "Arrays", difficulty: "Easy", patternNote: "leftSum == totalSum - leftSum - nums[i]." },
  { leetcodeNum: 118, title: "Pascal's Triangle", link: lc("pascals-triangle"), topic: "Arrays", difficulty: "Easy", patternNote: "row[j] = prev[j-1] + prev[j]." },
  { leetcodeNum: 414, title: "Third Maximum Number", link: lc("third-maximum-number"), topic: "Arrays", difficulty: "Easy", patternNote: "Track top 3 distinct values with long long sentinel." },
  { leetcodeNum: 448, title: "Find All Numbers Disappeared in an Array", link: lc("find-all-numbers-disappeared-in-an-array"), topic: "Arrays", difficulty: "Easy", patternNote: "Mark visited indices negative in-place." },
  { leetcodeNum: 977, title: "Squares of a Sorted Array", link: lc("squares-of-a-sorted-array"), topic: "Arrays", difficulty: "Easy", patternNote: "Two pointers at ends; place larger square at back." },
  { leetcodeNum: 1207, title: "Unique Number of Occurrences", link: lc("unique-number-of-occurrences"), topic: "Hashing", difficulty: "Easy", patternNote: "Frequency map + set of counts." },
  { leetcodeNum: 1299, title: "Replace Elements with Greatest Element on Right Side", link: lc("replace-elements-with-greatest-element-on-right-side"), topic: "Arrays", difficulty: "Easy", patternNote: "Traverse right-to-left keeping running max." },
  { leetcodeNum: 2057, title: "Smallest Index With Equal Value", link: lc("smallest-index-with-equal-value"), topic: "Arrays", difficulty: "Easy", patternNote: "First i where i % 10 == nums[i]." },
  { leetcodeNum: 2215, title: "Find the Difference of Two Arrays", link: lc("find-the-difference-of-two-arrays"), topic: "Hashing", difficulty: "Easy", patternNote: "Put both in unordered_set and diff." },
];

export interface RoadmapDsaItem {
  leetcodeNum: number;
  title: string;
  link: string;
  topic: string;
  difficulty: "Easy" | "Medium" | "Hard";
}

export interface RoadmapAimlItem {
  kind: "LEARN" | "CODE";
  title: string;
  description: string;
  link?: string;
}

export interface RoadmapCareerItem {
  title: string;
  description: string;
  link?: string;
}

export interface RoadmapDaySeed {
  dayNumber: number;
  weekNumber: number;
  monthNumber: number;
  dsaTasks: RoadmapDsaItem[];
  aimlTasks: RoadmapAimlItem[];
  careerTask: RoadmapCareerItem;
  englishTopic: string;
}

const p = (
  leetcodeNum: number,
  title: string,
  slug: string,
  topic: string,
  difficulty: "Easy" | "Medium" | "Hard"
): RoadmapDsaItem => ({
  leetcodeNum,
  title,
  link: lc(slug),
  topic,
  difficulty,
});

// 28 full day-by-day tasks (Month 1: Wed 9 Dec 2026 -> Tue 5 Jan 2027)
export const ROADMAP_DAYS_SEED: RoadmapDaySeed[] = [
  {
    dayNumber: 1,
    weekNumber: 1,
    monthNumber: 1,
    dsaTasks: [
      p(1, "Two Sum", "two-sum", "Hashing", "Easy"),
      p(217, "Contains Duplicate", "contains-duplicate", "Hashing", "Easy"),
      p(242, "Valid Anagram", "valid-anagram", "Strings", "Easy"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Python & NumPy Essentials", description: "Review Python list/dict comprehensions, virtual environments, and NumPy array creation/shapes." },
      { kind: "CODE", title: "NumPy Array Drills", description: "Write a Python script creating 1D/2D arrays, slicing, broadcasting, and dot products without loops." },
    ],
    careerTask: { title: "Audit & Clean GitHub Profile", description: "Create/update your GitHub profile README with your B.Tech CSE (AI/ML) focus, tech stack, and pinned repos." },
    englishTopic: "Introduce yourself in 2 minutes: name, college, branch (AI & ML), strengths, and 6-month internship goal.",
  },
  {
    dayNumber: 2,
    weekNumber: 1,
    monthNumber: 1,
    dsaTasks: [
      p(49, "Group Anagrams", "group-anagrams", "Hashing", "Medium"),
      p(347, "Top K Frequent Elements", "top-k-frequent-elements", "Hashing", "Medium"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "NumPy Vectorization & Broadcasting", description: "Understand broadcasting rules, axis operations (mean, std, argmax), and random number generation." },
      { kind: "CODE", title: "Standardize a Feature Matrix", description: "Implement z-score normalization (x - mean) / std and Euclidean distance matrix in pure NumPy." },
    ],
    careerTask: { title: "Upgrade LinkedIn Headline & About", description: "Write a crisp headline (e.g. '3rd Year B.Tech CSE (AI & ML) | C++ & Python | Building ML & Full-Stack Projects') and 3-paragraph About section." },
    englishTopic: "Explain what Artificial Intelligence vs Machine Learning means in simple words to a non-technical friend.",
  },
  {
    dayNumber: 3,
    weekNumber: 1,
    monthNumber: 1,
    dsaTasks: [
      p(238, "Product of Array Except Self", "product-of-array-except-self", "Arrays", "Medium"),
      p(128, "Longest Consecutive Sequence", "longest-consecutive-sequence", "Hashing", "Medium"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Pandas Series & DataFrames", description: "Study loc/iloc indexing, filtering rows, handling missing values (isna, fillna, dropna), and groupby." },
      { kind: "CODE", title: "Clean a Messy CSV Dataset", description: "Load a sample student/titanic CSV in Pandas, inspect info/describe, impute missing values, and compute group aggregations." },
    ],
    careerTask: { title: "Set Up Portfolio/Resume Repo", description: "Create a dedicated GitHub repository for your ML practice notebooks with clean READMEs and folder structure." },
    englishTopic: "Talk about one project or lab assignment you built in college: what problem it solved and how it worked.",
  },
  {
    dayNumber: 4,
    weekNumber: 1,
    monthNumber: 1,
    dsaTasks: [
      p(121, "Best Time to Buy and Sell Stock", "best-time-to-buy-and-sell-stock", "Arrays", "Easy"),
      p(53, "Maximum Subarray", "maximum-subarray", "Arrays", "Medium"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Exploratory Data Analysis (EDA) Basics", description: "Learn how to spot outliers, skewed distributions, and correlations before training any model." },
      { kind: "CODE", title: "Saturday Sprint: Matplotlib & Seaborn Plots", description: "Plot histograms, boxplots, and a correlation heatmap on a dataset and write 3 insights." },
    ],
    careerTask: { title: "Project Sprint (60m): Draft Resume v1 Structure", description: "Pick a clean 1-page ATS resume template (Overleaf/Jake's Resume) and fill Education, Skills, and placeholders." },
    englishTopic: "Describe your daily routine and how you balance college classes with self-study.",
  },
  {
    dayNumber: 5,
    weekNumber: 1,
    monthNumber: 1,
    dsaTasks: [],
    aimlTasks: [
      { kind: "LEARN", title: "Light Week 1 Recap", description: "Skim your Week 1 NumPy and Pandas notes. Rest your mind and prepare for Week 2." },
    ],
    careerTask: { title: "Weekly Plan Check", description: "Review your Week 1 progress and complete your Sunday Weekly Review." },
    englishTopic: "Reflect out loud on what went well this week and one habit you want to improve next week.",
  },
  {
    dayNumber: 6,
    weekNumber: 2,
    monthNumber: 1,
    dsaTasks: [
      p(125, "Valid Palindrome", "valid-palindrome", "Two Pointers", "Easy"),
      p(167, "Two Sum II - Input Array Is Sorted", "two-sum-ii-input-array-is-sorted", "Two Pointers", "Medium"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Supervised vs Unsupervised Learning", description: "Understand regression, classification, clustering, features, labels, and train/validation/test split." },
      { kind: "CODE", title: "Build Train/Test Splitter in Python", description: "Write a shuffled train_test_split function using NumPy indexing and verify class proportions." },
    ],
    careerTask: { title: "Write Resume Bullet Points", description: "Draft 2-3 action-verb bullet points for one existing college/personal project using 'Action + Tool + Outcome'." },
    englishTopic: "Tell me about yourself — practice a confident 90-second internship interview pitch.",
  },
  {
    dayNumber: 7,
    weekNumber: 2,
    monthNumber: 1,
    dsaTasks: [
      p(15, "3Sum", "3sum", "Two Pointers", "Medium"),
      p(11, "Container With Most Water", "container-with-most-water", "Two Pointers", "Medium"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Linear Regression & Loss Functions", description: "Study hypothesis h(x)=wx+b, MSE loss, and intuition behind Gradient Descent." },
      { kind: "CODE", title: "Linear Regression from Scratch", description: "Implement 1-variable Linear Regression with Gradient Descent in NumPy and plot the loss curve." },
    ],
    careerTask: { title: "Connect on LinkedIn", description: "Send 5 personalized connection requests to alumni or ML/SWE interns from Indian colleges." },
    englishTopic: "Explain the Two Pointers technique in C++ as if teaching a 1st-year student.",
  },
  {
    dayNumber: 8,
    weekNumber: 2,
    monthNumber: 1,
    dsaTasks: [
      p(344, "Reverse String", "reverse-string", "Two Pointers", "Easy"),
      p(392, "Is Subsequence", "is-subsequence", "Two Pointers", "Easy"),
      p(680, "Valid Palindrome II", "valid-palindrome-ii", "Two Pointers", "Easy"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Multiple Linear Regression & Overfitting", description: "Understand bias-variance tradeoff, L1 (Lasso) and L2 (Ridge) regularization." },
      { kind: "CODE", title: "House Price Prediction with scikit-learn", description: "Fit LinearRegression and Ridge on a sample housing dataset and compare train vs test RMSE." },
    ],
    careerTask: { title: "Polish GitHub Repo #1", description: "Add screenshots/plots, setup instructions, and clear problem statement to your EDA/regression repo." },
    englishTopic: "Why do you want an internship in SWE / AI-ML, and what makes you a fast learner?",
  },
  {
    dayNumber: 9,
    weekNumber: 2,
    monthNumber: 1,
    dsaTasks: [
      p(14, "Longest Common Prefix", "longest-common-prefix", "Strings", "Easy"),
      p(13, "Roman to Integer", "roman-to-integer", "Strings", "Easy"),
      p(28, "Find the Index of the First Occurrence in a String", "find-the-index-of-the-first-occurrence-in-a-string", "Strings", "Easy"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Logistic Regression & Sigmoid", description: "Learn binary classification, sigmoid function, decision boundary, and binary cross-entropy loss." },
      { kind: "CODE", title: "Logistic Regression Classifier", description: "Train a LogisticRegression model in scikit-learn on breast cancer / iris binary subset and print probabilities." },
    ],
    careerTask: { title: "Target Company Research", description: "List 10 startups or mid-size companies in India hiring Summer/Winter SWE or ML interns." },
    englishTopic: "Talk for 2 minutes about a failure or bug you struggled with and how you debugged it.",
  },
  {
    dayNumber: 10,
    weekNumber: 2,
    monthNumber: 1,
    dsaTasks: [
      p(3, "Longest Substring Without Repeating Characters", "longest-substring-without-repeating-characters", "Sliding Window", "Medium"),
      p(567, "Permutation in String", "permutation-in-string", "Sliding Window", "Medium"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Classification Metrics", description: "Master Confusion Matrix, Accuracy vs Precision vs Recall vs F1-Score, and ROC-AUC." },
      { kind: "CODE", title: "Evaluate Precision & Recall", description: "Compute confusion matrix, precision, recall, F1, and ROC curve on an imbalanced classification dataset." },
    ],
    careerTask: { title: "Resume Draft v1 Complete", description: "Finalize Resume v1 PDF and verify there are zero typos, clean spacing, and working GitHub/LinkedIn links." },
    englishTopic: "Explain overfitting and underfitting using a real-life exam preparation analogy.",
  },
  {
    dayNumber: 11,
    weekNumber: 2,
    monthNumber: 1,
    dsaTasks: [
      p(75, "Sort Colors", "sort-colors", "Two Pointers", "Medium"),
      p(42, "Trapping Rain Water", "trapping-rain-water", "Two Pointers", "Hard"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Feature Scaling & Encoding", description: "Compare StandardScaler vs MinMaxScaler, and One-Hot vs Label Encoding." },
      { kind: "CODE", title: "Saturday Sprint: scikit-learn Pipeline", description: "Build a ColumnTransformer + Pipeline combining scaling, encoding, and LogisticRegression." },
    ],
    careerTask: { title: "Project Sprint: Mini EDA Web/Notebook Showcase", description: "Publish your Week 2 ML notebook cleanly on GitHub with markdown commentary." },
    englishTopic: "What is your biggest strength and one weakness you are actively working on? (HR practice)",
  },
  {
    dayNumber: 12,
    weekNumber: 2,
    monthNumber: 1,
    dsaTasks: [],
    aimlTasks: [
      { kind: "LEARN", title: "Light Week 2 Recap", description: "Review Linear/Logistic Regression formulas and metrics notes." },
    ],
    careerTask: { title: "Weekly Review & Rest", description: "Complete Sunday Weekly Review and adjust next week's plan if needed." },
    englishTopic: "Speak freely for 2 minutes on a technology trend in AI that excites you.",
  },
  {
    dayNumber: 13,
    weekNumber: 3,
    monthNumber: 1,
    dsaTasks: [
      p(643, "Maximum Average Subarray I", "maximum-average-subarray-i", "Sliding Window", "Easy"),
      p(219, "Contains Duplicate II", "contains-duplicate-ii", "Sliding Window", "Easy"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "k-Nearest Neighbors (k-NN)", description: "Understand distance-based classification, choosing k, and why feature scaling is mandatory for k-NN." },
      { kind: "CODE", title: "k-NN Hyperparameter Curve", description: "Plot training vs validation accuracy for k = 1..25 using scikit-learn KNeighborsClassifier." },
    ],
    careerTask: { title: "React Refresher Setup", description: "Create a small React + Vite or Next.js sandbox to sharpen JS/React skills for upcoming full-stack work." },
    englishTopic: "Explain the Sliding Window pattern and when to use fixed vs variable window size.",
  },
  {
    dayNumber: 14,
    weekNumber: 3,
    monthNumber: 1,
    dsaTasks: [
      p(424, "Longest Repeating Character Replacement", "longest-repeating-character-replacement", "Sliding Window", "Medium"),
      p(209, "Minimum Size Subarray Sum", "minimum-size-subarray-sum", "Sliding Window", "Medium"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Data Leakage & Cross-Validation", description: "Learn k-Fold Cross-Validation and why scaling must happen inside CV folds." },
      { kind: "CODE", title: "k-Fold CV with Pipeline", description: "Use cross_val_score on a scikit-learn Pipeline and inspect mean +/- std accuracy." },
    ],
    careerTask: { title: "LinkedIn Post #1", description: "Write a short, honest post sharing something concrete you learned this week (e.g. ML pipeline or DSA pattern)." },
    englishTopic: "Walk through how you would test if a machine learning model is actually good or just memorizing data.",
  },
  {
    dayNumber: 15,
    weekNumber: 3,
    monthNumber: 1,
    dsaTasks: [
      p(560, "Subarray Sum Equals K", "subarray-sum-equals-k", "Hashing", "Medium"),
      p(383, "Ransom Note", "ransom-note", "Hashing", "Easy"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Probability & Bayes Intuition for ML", description: "Review conditional probability, Bayes theorem, and Naive Bayes classifier intuition." },
      { kind: "CODE", title: "Spam Classifier with Naive Bayes", description: "Use CountVectorizer + MultinomialNB on a small SMS spam sample dataset." },
    ],
    careerTask: { title: "Explore Kaggle Datasets", description: "Browse Kaggle and bookmark 2 clean tabular datasets for your Month 2 end-to-end ML project." },
    englishTopic: "Describe a time you worked in a team or helped a classmate solve a technical problem.",
  },
  {
    dayNumber: 16,
    weekNumber: 3,
    monthNumber: 1,
    dsaTasks: [
      p(205, "Isomorphic Strings", "isomorphic-strings", "Hashing", "Easy"),
      p(290, "Word Pattern", "word-pattern", "Hashing", "Easy"),
      p(387, "First Unique Character in a String", "first-unique-character-in-a-string", "Strings", "Easy"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Handling Imbalanced Datasets", description: "Learn class_weight='balanced', precision-recall tradeoff, and threshold tuning." },
      { kind: "CODE", title: "Threshold Tuning Experiment", description: "Adjust predict_proba thresholds on a classification model and observe precision/recall shifts." },
    ],
    careerTask: { title: "GitHub Commit Hygiene", description: "Practice writing clean commit messages and pushing daily progress consistently." },
    englishTopic: "If an interviewer asks 'Why should we hire you over other 3rd-year students?', how do you answer?",
  },
  {
    dayNumber: 17,
    weekNumber: 3,
    monthNumber: 1,
    dsaTasks: [
      p(438, "Find All Anagrams in a String", "find-all-anagrams-in-a-string", "Sliding Window", "Medium"),
      p(904, "Fruit Into Baskets", "fruit-into-baskets", "Sliding Window", "Medium"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Feature Engineering Techniques", description: "Study log transforms, interaction features, date/time extraction, and correlation filtering." },
      { kind: "CODE", title: "Feature Engineering Mini-Lab", description: "Add 3 engineered features to your chosen Kaggle dataset and measure CV score improvement." },
    ],
    careerTask: { title: "Draft Cold-Email / Referral Template", description: "Write a 4-sentence cold DM/email template asking for internship feedback or referral." },
    englishTopic: "Explain hash maps (unordered_map in C++) and why average lookup is O(1).",
  },
  {
    dayNumber: 18,
    weekNumber: 3,
    monthNumber: 1,
    dsaTasks: [
      p(189, "Rotate Array", "rotate-array", "Arrays", "Medium"),
      p(56, "Merge Intervals", "merge-intervals", "Arrays", "Medium"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Model Persistence with Joblib", description: "Learn how to save and reload trained scikit-learn pipelines cleanly." },
      { kind: "CODE", title: "Saturday Sprint: Save & Predict CLI", description: "Train a classifier, save it with joblib, and load it in a separate predict.py script." },
    ],
    careerTask: { title: "Project Sprint: Plan Project 1 Scope", description: "Define dataset, target metric, and clean architecture for your End-to-End ML project." },
    englishTopic: "Give a 2-minute overview of the tech stack you use (C++, Python, React/Node) and why.",
  },
  {
    dayNumber: 19,
    weekNumber: 3,
    monthNumber: 1,
    dsaTasks: [],
    aimlTasks: [
      { kind: "LEARN", title: "Light Week 3 Recap", description: "Review cross-validation, data leakage, and feature engineering notes." },
    ],
    careerTask: { title: "Weekly Review & Rest", description: "Complete Sunday Weekly Review and recharge." },
    englishTopic: "Talk about how your confidence in speaking English has changed over the first 3 weeks.",
  },
  {
    dayNumber: 20,
    weekNumber: 4,
    monthNumber: 1,
    dsaTasks: [
      p(57, "Insert Interval", "insert-interval", "Arrays", "Medium"),
      p(36, "Valid Sudoku", "valid-sudoku", "Hashing", "Medium"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Unsupervised Learning: K-Means & PCA", description: "Understand clustering inertia (elbow method) and dimensionality reduction intuition." },
      { kind: "CODE", title: "Customer Segmentation Mini-Notebook", description: "Run KMeans with elbow plot and visualize 2D PCA clusters using Matplotlib." },
    ],
    careerTask: { title: "Start Portfolio Outline", description: "Sketch the sections for a minimal developer portfolio (Hero, Projects, Skills, Contact)." },
    englishTopic: "Explain the difference between supervised and unsupervised learning with examples.",
  },
  {
    dayNumber: 21,
    weekNumber: 4,
    monthNumber: 1,
    dsaTasks: [
      p(54, "Spiral Matrix", "spiral-matrix", "Arrays", "Medium"),
      p(73, "Set Matrix Zeroes", "set-matrix-zeroes", "Arrays", "Medium"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "SQL Basics for Data & ML Roles", description: "Learn SELECT, WHERE, GROUP BY, HAVING, and INNER/LEFT JOIN." },
      { kind: "CODE", title: "SQL Practice Queries", description: "Run 10 SQL queries using Python sqlite3 on a mock orders/users table." },
    ],
    careerTask: { title: "Resume Peer/Self Audit", description: "Check every bullet on Resume v1 for measurable impact and clarity." },
    englishTopic: "Describe a technical topic you found hard at first and how you eventually understood it.",
  },
  {
    dayNumber: 22,
    weekNumber: 4,
    monthNumber: 1,
    dsaTasks: [
      p(48, "Rotate Image", "rotate-image", "Arrays", "Medium"),
      p(1679, "Max Number of K-Sum Pairs", "max-number-of-k-sum-pairs", "Two Pointers", "Medium"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Decision Trees Intuition", description: "Study Gini impurity, entropy, information gain, and max_depth pruning." },
      { kind: "CODE", title: "Visualize a Decision Tree", description: "Train DecisionTreeClassifier and plot the tree rules with sklearn.tree.plot_tree." },
    ],
    careerTask: { title: "Update LinkedIn Featured Section", description: "Pin your Resume v1 or best GitHub repo in your LinkedIn Featured section." },
    englishTopic: "Where do you see yourself growing during a 6-month engineering internship?",
  },
  {
    dayNumber: 23,
    weekNumber: 4,
    monthNumber: 1,
    dsaTasks: [
      p(881, "Boats to Save People", "boats-to-save-people", "Two Pointers", "Medium"),
      p(5, "Longest Palindromic Substring", "longest-palindromic-substring", "Strings", "Medium"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Random Forests & Bagging", description: "Understand bootstrap aggregating, feature subsampling, and why ensembles reduce variance." },
      { kind: "CODE", title: "Compare Tree vs Random Forest", description: "Benchmark DecisionTree vs RandomForestClassifier on the same CV split." },
    ],
    careerTask: { title: "Node/Express API Refresher", description: "Build a tiny 2-route Express or Next.js API endpoint to keep backend muscles warm." },
    englishTopic: "Explain how a Random Forest avoids overfitting compared to a single Decision Tree.",
  },
  {
    dayNumber: 24,
    weekNumber: 4,
    monthNumber: 1,
    dsaTasks: [
      p(647, "Palindromic Substrings", "palindromic-substrings", "Strings", "Medium"),
      p(76, "Minimum Window Substring", "minimum-window-substring", "Sliding Window", "Hard"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Hyperparameter Tuning", description: "Compare GridSearchCV vs RandomizedSearchCV and parameter spaces." },
      { kind: "CODE", title: "Tune Random Forest with GridSearchCV", description: "Run RandomizedSearchCV over n_estimators, max_depth, and min_samples_split." },
    ],
    careerTask: { title: "Build Internship Wishlist", description: "Add 10-15 target companies (ML, SWE, Data, Startups) to your Internship Tracker wishlist." },
    englishTopic: "Practice answering: 'Tell me about a time you handled tight deadlines during college exams.'",
  },
  {
    dayNumber: 25,
    weekNumber: 4,
    monthNumber: 1,
    dsaTasks: [
      p(1004, "Max Consecutive Ones III", "max-consecutive-ones-iii", "Sliding Window", "Medium"),
      p(239, "Sliding Window Maximum", "sliding-window-maximum", "Sliding Window", "Hard"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Gradient Boosting & XGBoost Intuition", description: "Understand sequential residual fitting vs parallel bagging." },
      { kind: "CODE", title: "Saturday Sprint: Kickoff Kaggle Project 1", description: "Create Project 1 repo, load Kaggle dataset, and complete clean EDA + baseline model." },
    ],
    careerTask: { title: "Project Sprint: Project 1 Repo Setup", description: "Write Project 1 README with objective, dataset link, and baseline metric." },
    englishTopic: "Pitch your End-to-End ML project idea in 2 minutes: problem, dataset, and real-world value.",
  },
  {
    dayNumber: 26,
    weekNumber: 4,
    monthNumber: 1,
    dsaTasks: [],
    aimlTasks: [
      { kind: "LEARN", title: "Month 1 Synthesis", description: "Review Month 1 notes across Arrays, Strings, Hashing, Two Pointers, Sliding Window, and ML Basics." },
    ],
    careerTask: { title: "Month 1 Sunday Review", description: "Complete your Sunday Weekly Review and celebrate finishing Month 1!" },
    englishTopic: "Record a 2-minute summary of everything you achieved in your first 4 weeks.",
  },
  {
    dayNumber: 27,
    weekNumber: 4,
    monthNumber: 1,
    dsaTasks: [
      p(18, "4Sum", "4sum", "Two Pointers", "Medium"),
      p(523, "Continuous Subarray Sum", "continuous-subarray-sum", "Hashing", "Medium"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Error Analysis & Model Debugging", description: "Learn how to inspect worst predictions and residual plots to guide iteration." },
      { kind: "CODE", title: "Residual & Error Analysis Script", description: "Inspect top 10 misclassified samples from your baseline model and hypothesize fixes." },
    ],
    careerTask: { title: "Clean & Document Month 1 Code", description: "Ensure all Month 1 repositories have clean requirements.txt and usage instructions." },
    englishTopic: "Explain how you debug when a model's validation score is much lower than training score.",
  },
  {
    dayNumber: 28,
    weekNumber: 4,
    monthNumber: 1,
    dsaTasks: [
      p(454, "4Sum II", "4sum-ii", "Hashing", "Medium"),
      p(496, "Next Greater Element I", "next-greater-element-i", "Stack", "Easy"),
    ],
    aimlTasks: [
      { kind: "LEARN", title: "Month 2 Preview: ML Pipelines & Deployment Mindset", description: "Plan how Project 1 will expose predictions cleanly via Python/Streamlit or FastAPI." },
      { kind: "CODE", title: "Refactor Project 1 Preprocessing", description: "Move notebook preprocessing logic into modular src/ Python functions." },
    ],
    careerTask: { title: "Prepare for Month 2 Execution", description: "Review your Profile Checklist and set concrete targets for Month 2." },
    englishTopic: "Deliver your updated 2-minute self-introduction smoothly without reading from notes.",
  },
];

// Week-level templates for Weeks 5-26 (Months 2-6)
export const ROADMAP_WEEK_TEMPLATES = [
  // Month 2 (Weeks 5-8)
  {
    weekNumber: 5,
    monthNumber: 2,
    dsaTopic: "Linked List",
    dsaProblems: [
      p(206, "Reverse Linked List", "reverse-linked-list", "Linked List", "Easy"),
      p(21, "Merge Two Sorted Lists", "merge-two-sorted-lists", "Linked List", "Easy"),
      p(141, "Linked List Cycle", "linked-list-cycle", "Linked List", "Easy"),
      p(19, "Remove Nth Node From End of List", "remove-nth-node-from-end-of-list", "Linked List", "Medium"),
      p(143, "Reorder List", "reorder-list", "Linked List", "Medium"),
      p(2, "Add Two Numbers", "add-two-numbers", "Linked List", "Medium"),
    ],
    aimlFocus: "scikit-learn mastery, Decision Trees & Random Forest tuning",
    careerFocus: "Build Project 1 (End-to-End ML on Kaggle dataset) — feature engineering & model selection",
    englishFocus: "Explain ML model metrics (Precision, Recall, F1, RMSE) clearly in 2 minutes",
  },
  {
    weekNumber: 6,
    monthNumber: 2,
    dsaTopic: "Stack & Queue",
    dsaProblems: [
      p(20, "Valid Parentheses", "valid-parentheses", "Stack", "Easy"),
      p(155, "Min Stack", "min-stack", "Stack", "Medium"),
      p(150, "Evaluate Reverse Polish Notation", "evaluate-reverse-polish-notation", "Stack", "Medium"),
      p(739, "Daily Temperatures", "daily-temperatures", "Stack", "Medium"),
      p(853, "Car Fleet", "car-fleet", "Stack", "Medium"),
      p(232, "Implement Queue using Stacks", "implement-queue-using-stacks", "Queue", "Easy"),
    ],
    aimlFocus: "Cross-validation, Gradient Boosting / XGBoost & SQL Joins/Aggregations",
    careerFocus: "Finish Project 1 UI/demo, push clean README + architecture diagram, add resume bullets",
    englishFocus: "Explain Project 1 end-to-end as an interviewer walkthrough",
  },
  {
    weekNumber: 7,
    monthNumber: 2,
    dsaTopic: "Binary Search",
    dsaProblems: [
      p(704, "Binary Search", "binary-search", "Binary Search", "Easy"),
      p(74, "Search a 2D Matrix", "search-a-2d-matrix", "Binary Search", "Medium"),
      p(875, "Koko Eating Bananas", "koko-eating-bananas", "Binary Search", "Medium"),
      p(153, "Find Minimum in Rotated Sorted Array", "find-minimum-in-rotated-sorted-array", "Binary Search", "Medium"),
      p(33, "Search in Rotated Sorted Array", "search-in-rotated-sorted-array", "Binary Search", "Medium"),
      p(981, "Time Based Key-Value Store", "time-based-key-value-store", "Binary Search", "Medium"),
    ],
    aimlFocus: "SQL window functions & analytics queries + ML deployment basics (Streamlit/FastAPI intro)",
    careerFocus: "Start Project 2 (Full-stack React + Node/Express) schema & API design",
    englishFocus: "Practice HR questions: teamwork, conflict resolution, and handling deadlines",
  },
  {
    weekNumber: 8,
    monthNumber: 2,
    dsaTopic: "Recursion & Backtracking",
    dsaProblems: [
      p(78, "Subsets", "subsets", "Recursion", "Medium"),
      p(39, "Combination Sum", "combination-sum", "Recursion", "Medium"),
      p(46, "Permutations", "permutations", "Recursion", "Medium"),
      p(90, "Subsets II", "subsets-ii", "Recursion", "Medium"),
      p(79, "Word Search", "word-search", "Recursion", "Medium"),
      p(131, "Palindrome Partitioning", "palindrome-partitioning", "Recursion", "Medium"),
    ],
    aimlFocus: "Month 2 ML consolidation + SQL practice + NumPy/PyTorch tensor bridge",
    careerFocus: "Build core backend/frontend features for Project 2 & prepare Resume v1.5",
    englishFocus: "Speak concisely about recursion/backtracking tradeoffs",
  },
  // Month 3 (Weeks 9-13) — START APPLYING
  {
    weekNumber: 9,
    monthNumber: 3,
    dsaTopic: "Trees (DFS)",
    dsaProblems: [
      p(226, "Invert Binary Tree", "invert-binary-tree", "Trees", "Easy"),
      p(104, "Maximum Depth of Binary Tree", "maximum-depth-of-binary-tree", "Trees", "Easy"),
      p(543, "Diameter of Binary Tree", "diameter-of-binary-tree", "Trees", "Easy"),
      p(110, "Balanced Binary Tree", "balanced-binary-tree", "Trees", "Easy"),
      p(100, "Same Tree", "same-tree", "Trees", "Easy"),
      p(572, "Subtree of Another Tree", "subtree-of-another-tree", "Trees", "Easy"),
    ],
    aimlFocus: "PyTorch basics: tensors, autograd, datasets, DataLoader",
    careerFocus: "START APPLYING: send 5+ tailored internship applications + continue Project 2",
    englishFocus: "Practice cold-outreach & recruiter intro pitch",
  },
  {
    weekNumber: 10,
    monthNumber: 3,
    dsaTopic: "Trees (BFS & BST)",
    dsaProblems: [
      p(235, "Lowest Common Ancestor of a Binary Search Tree", "lowest-common-ancestor-of-a-binary-search-tree", "Trees", "Medium"),
      p(102, "Binary Tree Level Order Traversal", "binary-tree-level-order-traversal", "Trees", "Medium"),
      p(199, "Binary Tree Right Side View", "binary-tree-right-side-view", "Trees", "Medium"),
      p(98, "Validate Binary Search Tree", "validate-binary-search-tree", "Trees", "Medium"),
      p(230, "Kth Smallest Element in a BST", "kth-smallest-element-in-a-bst", "Trees", "Medium"),
      p(105, "Construct Binary Tree from Preorder and Inorder Traversal", "construct-binary-tree-from-preorder-and-inorder-traversal", "Trees", "Medium"),
    ],
    aimlFocus: "Neural Networks in PyTorch: MLP, activations, training loop",
    careerFocus: "Weekly applications (5+) + Project 2 auth/API integration",
    englishFocus: "Explain backpropagation and gradient descent without jargon",
  },
  {
    weekNumber: 11,
    monthNumber: 3,
    dsaTopic: "Heaps / Priority Queue",
    dsaProblems: [
      p(703, "Kth Largest Element in a Stream", "kth-largest-element-in-a-stream", "Heaps", "Easy"),
      p(1046, "Last Stone Weight", "last-stone-weight", "Heaps", "Easy"),
      p(973, "K Closest Points to Origin", "k-closest-points-to-origin", "Heaps", "Medium"),
      p(215, "Kth Largest Element in an Array", "kth-largest-element-in-an-array", "Heaps", "Medium"),
      p(621, "Task Scheduler", "task-scheduler", "Heaps", "Medium"),
      p(355, "Design Twitter", "design-twitter", "Heaps", "Medium"),
    ],
    aimlFocus: "Convolutional Neural Networks (CNN): conv layers, pooling, image classification",
    careerFocus: "Deploy Project 2 (Full-stack React/Node) + send 5+ applications & follow-ups",
    englishFocus: "Present Project 2 architecture, challenges, and trade-offs",
  },
  {
    weekNumber: 12,
    monthNumber: 3,
    dsaTopic: "BFS & DFS on Grids",
    dsaProblems: [
      p(200, "Number of Islands", "number-of-islands", "Graphs", "Medium"),
      p(695, "Max Area of Island", "max-area-of-island", "Graphs", "Medium"),
      p(994, "Rotting Oranges", "rotting-oranges", "Graphs", "Medium"),
      p(130, "Surrounded Regions", "surrounded-regions", "Graphs", "Medium"),
      p(417, "Pacific Atlantic Water Flow", "pacific-atlantic-water-flow", "Graphs", "Medium"),
      p(133, "Clone Graph", "clone-graph", "Graphs", "Medium"),
    ],
    aimlFocus: "Transfer learning with pretrained CNNs (ResNet/MobileNet) in PyTorch",
    careerFocus: "Weekly applications (5+) + update Resume v2 with Project 1 & Project 2",
    englishFocus: "Mock phone screen answers for ML and Full-Stack roles",
  },
  {
    weekNumber: 13,
    monthNumber: 3,
    dsaTopic: "Tries & Mixed Trees",
    dsaProblems: [
      p(208, "Implement Trie (Prefix Tree)", "implement-trie-prefix-tree", "Trees", "Medium"),
      p(211, "Design Add and Search Words Data Structure", "design-add-and-search-words-data-structure", "Trees", "Medium"),
      p(1448, "Count Good Nodes in Binary Tree", "count-good-nodes-in-binary-tree", "Trees", "Medium"),
      p(124, "Binary Tree Maximum Path Sum", "binary-tree-maximum-path-sum", "Trees", "Hard"),
    ],
    aimlFocus: "Deep Learning regularization: BatchNorm, Dropout, Adam optimizer",
    careerFocus: "Weekly applications + portfolio site live",
    englishFocus: "Behavioral STAR method story practice",
  },
  // Month 4 (Weeks 14-17)
  {
    weekNumber: 14,
    monthNumber: 4,
    dsaTopic: "Graphs (Topological Sort & Union Find)",
    dsaProblems: [
      p(207, "Course Schedule", "course-schedule", "Graphs", "Medium"),
      p(210, "Course Schedule II", "course-schedule-ii", "Graphs", "Medium"),
      p(684, "Redundant Connection", "redundant-connection", "Graphs", "Medium"),
      p(547, "Number of Provinces", "number-of-provinces", "Graphs", "Medium"),
      p(743, "Network Delay Time", "network-delay-time", "Graphs", "Medium"),
      p(787, "Cheapest Flights Within K Stops", "cheapest-flights-within-k-stops", "Graphs", "Medium"),
    ],
    aimlFocus: "NLP fundamentals: tokenization, TF-IDF, word embeddings",
    careerFocus: "Weekly applications (7+) + mock technical interview practice",
    englishFocus: "Think-aloud problem solving narration in English",
  },
  {
    weekNumber: 15,
    monthNumber: 4,
    dsaTopic: "Greedy",
    dsaProblems: [
      p(55, "Jump Game", "jump-game", "Greedy", "Medium"),
      p(45, "Jump Game II", "jump-game-ii", "Greedy", "Medium"),
      p(134, "Gas Station", "gas-station", "Greedy", "Medium"),
      p(846, "Hand of Straights", "hand-of-straights", "Greedy", "Medium"),
      p(763, "Partition Labels", "partition-labels", "Greedy", "Medium"),
      p(678, "Valid Parenthesis String", "valid-parenthesis-string", "Greedy", "Medium"),
    ],
    aimlFocus: "Transformers architecture: self-attention, positional encoding, Hugging Face pipelines",
    careerFocus: "Resume polish + referrals outreach + applications",
    englishFocus: "Explain self-attention and transformers cleanly in 2 minutes",
  },
  {
    weekNumber: 16,
    monthNumber: 4,
    dsaTopic: "Intro 1D Dynamic Programming",
    dsaProblems: [
      p(70, "Climbing Stairs", "climbing-stairs", "DP", "Easy"),
      p(746, "Min Cost Climbing Stairs", "min-cost-climbing-stairs", "DP", "Easy"),
      p(198, "House Robber", "house-robber", "DP", "Medium"),
      p(213, "House Robber II", "house-robber-ii", "DP", "Medium"),
      p(322, "Coin Change", "coin-change", "DP", "Medium"),
      p(300, "Longest Increasing Subsequence", "longest-increasing-subsequence", "DP", "Medium"),
    ],
    aimlFocus: "Fine-tuning / inference with Hugging Face Transformers",
    careerFocus: "Plan Project 3 (LLM/RAG app) + mock interviews + applications",
    englishFocus: "Mock interview feedback review & repeated mistakes cleanup",
  },
  {
    weekNumber: 17,
    monthNumber: 4,
    dsaTopic: "1D DP & Intervals",
    dsaProblems: [
      p(139, "Word Break", "word-break", "DP", "Medium"),
      p(152, "Maximum Product Subarray", "maximum-product-subarray", "DP", "Medium"),
      p(416, "Partition Equal Subset Sum", "partition-equal-subset-sum", "DP", "Medium"),
      p(435, "Non-overlapping Intervals", "non-overlapping-intervals", "Greedy", "Medium"),
    ],
    aimlFocus: "Embeddings, vector databases (FAISS/Chroma), and RAG architecture",
    careerFocus: "Start Project 3 (LLM/RAG) + weekly applications",
    englishFocus: "Explain RAG vs fine-tuning in an interview setting",
  },
  // Month 5 (Weeks 18-22)
  {
    weekNumber: 18,
    monthNumber: 5,
    dsaTopic: "2D Dynamic Programming",
    dsaProblems: [
      p(62, "Unique Paths", "unique-paths", "DP", "Medium"),
      p(1143, "Longest Common Subsequence", "longest-common-subsequence", "DP", "Medium"),
      p(309, "Best Time to Buy and Sell Stock with Cooldown", "best-time-to-buy-and-sell-stock-with-cooldown", "DP", "Medium"),
      p(518, "Coin Change II", "coin-change-ii", "DP", "Medium"),
      p(494, "Target Sum", "target-sum", "DP", "Medium"),
      p(72, "Edit Distance", "edit-distance", "DP", "Medium"),
    ],
    aimlFocus: "Build LLM/RAG Project 3 + FastAPI inference backend",
    careerFocus: "Heavy applications (8-10/week) + CS fundamentals: OOP & DBMS",
    englishFocus: "System & project deep-dive speaking drills",
  },
  {
    weekNumber: 19,
    monthNumber: 5,
    dsaTopic: "Mixed Mediums (Arrays/Trees/Graphs)",
    dsaProblems: [
      p(146, "LRU Cache", "lru-cache", "Linked List", "Medium"),
      p(295, "Find Median from Data Stream", "find-median-from-data-stream", "Heaps", "Hard"),
      p(91, "Decode Ways", "decode-ways", "DP", "Medium"),
      p(127, "Word Ladder", "word-ladder", "Graphs", "Hard"),
    ],
    aimlFocus: "Docker basics (Dockerfile, containers) + deploy Project 3 API",
    careerFocus: "Heavy applications + CS fundamentals: Operating Systems (processes, threads, deadlocks)",
    englishFocus: "Explain OS/DBMS concepts concisely in mock HR/tech rounds",
  },
  {
    weekNumber: 20,
    monthNumber: 5,
    dsaTopic: "Mixed Mediums (DP & Sliding Window)",
    dsaProblems: [
      p(97, "Interleaving String", "interleaving-string", "DP", "Medium"),
      p(115, "Distinct Subsequences", "distinct-subsequences", "DP", "Hard"),
      p(84, "Largest Rectangle in Histogram", "largest-rectangle-in-histogram", "Stack", "Hard"),
      p(23, "Merge k Sorted Lists", "merge-k-sorted-lists", "Heaps", "Hard"),
    ],
    aimlFocus: "LLM evaluation, prompt engineering, and latency/cost optimization",
    careerFocus: "Heavy applications + CS fundamentals: Computer Networks (HTTP, TCP/UDP, DNS)",
    englishFocus: "Project 3 live demo narration practice",
  },
  {
    weekNumber: 21,
    monthNumber: 5,
    dsaTopic: "Mixed Mediums & Timed OAs",
    dsaProblems: [
      p(4, "Median of Two Sorted Arrays", "median-of-two-sorted-arrays", "Binary Search", "Hard"),
      p(25, "Reverse Nodes in k-Group", "reverse-nodes-in-k-group", "Linked List", "Hard"),
      p(1584, "Min Cost to Connect All Points", "min-cost-to-connect-all-points", "Graphs", "Medium"),
      p(1091, "Shortest Path in Binary Matrix", "shortest-path-in-binary-matrix", "Graphs", "Medium"),
    ],
    aimlFocus: "End-to-end ML system design basics (data pipeline, monitoring, drift)",
    careerFocus: "Heavy applications + OA speed drills + Resume v3 with all 3 projects",
    englishFocus: "Timed 2-minute answers to toughest behavioral questions",
  },
  {
    weekNumber: 22,
    monthNumber: 5,
    dsaTopic: "Timed OA Simulations",
    dsaProblems: [
      p(394, "Decode String", "decode-string", "Stack", "Medium"),
      p(227, "Basic Calculator II", "basic-calculator-ii", "Stack", "Medium"),
      p(542, "01 Matrix", "01-matrix", "Graphs", "Medium"),
      p(931, "Minimum Falling Path Sum", "minimum-falling-path-sum", "DP", "Medium"),
    ],
    aimlFocus: "ML interview theory: bias-variance, regularization, gradient boosting, attention",
    careerFocus: "Heavy applications + follow-up emails on applied roles",
    englishFocus: "Mock interview debrief & clarity polishing",
  },
  // Month 6 (Weeks 23-26)
  {
    weekNumber: 23,
    monthNumber: 6,
    dsaTopic: "Company-wise Practice (Set 1)",
    dsaProblems: [
      p(138, "Copy List with Random Pointer", "copy-list-with-random-pointer", "Linked List", "Medium"),
      p(380, "Insert Delete GetRandom O(1)", "insert-delete-getrandom-o1", "Hashing", "Medium"),
      p(735, "Asteroid Collision", "asteroid-collision", "Stack", "Medium"),
      p(863, "All Nodes Distance K in Binary Tree", "all-nodes-distance-k-in-binary-tree", "Trees", "Medium"),
    ],
    aimlFocus: "Revise supervised learning, metrics, and Python/SQL coding rounds",
    careerFocus: "Interviews, follow-ups, and targeted startup outreach",
    englishFocus: "Company-specific 'Why this company?' 2-minute pitch",
  },
  {
    weekNumber: 24,
    monthNumber: 6,
    dsaTopic: "Company-wise Practice (Set 2)",
    dsaProblems: [
      p(31, "Next Permutation", "next-permutation", "Arrays", "Medium"),
      p(287, "Find the Duplicate Number", "find-the-duplicate-number", "Linked List", "Medium"),
      p(34, "Find First and Last Position of Element in Sorted Array", "find-first-and-last-position-of-element-in-sorted-array", "Binary Search", "Medium"),
      p(212, "Word Search II", "word-search-ii", "Trees", "Hard"),
    ],
    aimlFocus: "Revise deep learning, CNNs, Transformers, and RAG project trade-offs",
    careerFocus: "Active interview prep + follow-up reminders",
    englishFocus: "Full 10-minute self-mock interview (intro + project + questions)",
  },
  {
    weekNumber: 25,
    monthNumber: 6,
    dsaTopic: "Weak-Topic & Revision Sprint",
    dsaProblems: [
      p(50, "Pow(x, n)", "powx-n", "Recursion", "Medium"),
      p(785, "Is Graph Bipartite?", "is-graph-bipartite", "Graphs", "Medium"),
      p(377, "Combination Sum IV", "combination-sum-iv", "DP", "Medium"),
      p(41, "First Missing Positive", "first-missing-positive", "Hashing", "Hard"),
    ],
    aimlFocus: "Rapid ML & CS fundamentals flash revision",
    careerFocus: "Interview loops, take-home assignments & follow-ups",
    englishFocus: "Questions to ask the interviewer at the end of a call",
  },
  {
    weekNumber: 26,
    monthNumber: 6,
    dsaTopic: "Final Interview Readiness",
    dsaProblems: [
      p(162, "Find Peak Element", "find-peak-element", "Binary Search", "Medium"),
      p(40, "Combination Sum II", "combination-sum-ii", "Recursion", "Medium"),
      p(721, "Accounts Merge", "accounts-merge", "Graphs", "Medium"),
      p(114, "Flatten Binary Tree to Linked List", "flatten-binary-tree-to-linked-list", "Trees", "Medium"),
    ],
    aimlFocus: "Final ML theory & project defense revision",
    careerFocus: "Closing internship offers, follow-ups, and offer evaluation",
    englishFocus: "Confident offer/internship onboarding communication",
  },
];

export const SEED_AIML_TOPICS = [
  { month: 1, title: "Python for Data Science", category: "Foundations", resources: ["https://docs.python.org/3/tutorial/"], sortOrder: 1 },
  { month: 1, title: "NumPy Arrays, Vectorization & Broadcasting", category: "Foundations", resources: ["https://numpy.org/doc/stable/user/quickstart.html"], sortOrder: 2 },
  { month: 1, title: "Pandas Data Cleaning & GroupBy", category: "Foundations", resources: ["https://pandas.pydata.org/docs/user_guide/10min.html"], sortOrder: 3 },
  { month: 1, title: "Matplotlib & Seaborn EDA Visualization", category: "Foundations", resources: ["https://seaborn.pydata.org/tutorial.html"], sortOrder: 4 },
  { month: 1, title: "Linear & Logistic Regression + Gradient Descent", category: "Classical ML", resources: ["https://scikit-learn.org/stable/modules/linear_model.html"], sortOrder: 5 },
  { month: 2, title: "scikit-learn Pipelines & Feature Engineering", category: "Classical ML", resources: ["https://scikit-learn.org/stable/modules/compose.html"], sortOrder: 6 },
  { month: 2, title: "Decision Trees, Random Forests & Gradient Boosting", category: "Classical ML", resources: ["https://scikit-learn.org/stable/modules/ensemble.html"], sortOrder: 7 },
  { month: 2, title: "Evaluation Metrics & Cross-Validation", category: "Classical ML", resources: ["https://scikit-learn.org/stable/modules/cross_validation.html"], sortOrder: 8 },
  { month: 2, title: "SQL Basics (Joins, Group By, Window Functions)", category: "Data", resources: ["https://sqlbolt.com/"], sortOrder: 9 },
  { month: 3, title: "PyTorch Tensors, Autograd & Training Loops", category: "Deep Learning", resources: ["https://pytorch.org/tutorials/beginner/basics/intro.html"], sortOrder: 10 },
  { month: 3, title: "Neural Networks & Backpropagation", category: "Deep Learning", resources: ["https://www.3blue1brown.com/topics/neural-networks"], sortOrder: 11 },
  { month: 3, title: "Convolutional Neural Networks (CNNs)", category: "Deep Learning", resources: ["https://cs231n.github.io/convolutional-networks/"], sortOrder: 12 },
  { month: 4, title: "NLP Fundamentals & Tokenization", category: "NLP & LLMs", resources: ["https://huggingface.co/learn/nlp-course/chapter1/1"], sortOrder: 13 },
  { month: 4, title: "Transformers & Self-Attention", category: "NLP & LLMs", resources: ["https://jalammar.github.io/illustrated-transformer/"], sortOrder: 14 },
  { month: 4, title: "Hugging Face Ecosystem", category: "NLP & LLMs", resources: ["https://huggingface.co/docs/transformers/index"], sortOrder: 15 },
  { month: 5, title: "LLM & RAG Architecture (Embeddings + Vector DB)", category: "NLP & LLMs", resources: ["https://docs.python.org/3/"], sortOrder: 16 },
  { month: 5, title: "Model Deployment with FastAPI & Docker Basics", category: "MLOps", resources: ["https://fastapi.tiangolo.com/"], sortOrder: 17 },
  { month: 6, title: "ML Theory & System Design Interview Prep", category: "Interviews", resources: ["https://madewithml.com/"], sortOrder: 18 },
];

export const SEED_PROJECTS = [
  {
    title: "End-to-End ML Predictor (Kaggle Dataset)",
    idea: "Clean, explore, train, and deploy a tabular ML model on a real Kaggle dataset with scikit-learn Pipelines, cross-validation, and an interactive prediction UI.",
    stack: "Python, Pandas, scikit-learn, XGBoost, Streamlit / FastAPI",
    status: "IDEA",
    isSuggested: true,
    resumeBullets: [
      "Built an end-to-end ML pipeline with automated feature engineering, cross-validation, and hyperparameter tuning.",
      "Improved target validation metric over baseline and exposed real-time predictions via a clean API/UI.",
    ],
  },
  {
    title: "Full-Stack Student / Developer Web App",
    idea: "Build and deploy a production-style full-stack web app with authentication, REST API, database persistence, and responsive UI.",
    stack: "React, Node.js, Express, SQLite/PostgreSQL, Tailwind CSS",
    status: "IDEA",
    isSuggested: true,
    resumeBullets: [
      "Engineered a responsive React + Node/Express application with validated REST endpoints and relational persistence.",
      "Deployed the full-stack app with clean error handling and mobile-first UX.",
    ],
  },
  {
    title: "Domain Q&A LLM / RAG Assistant",
    idea: "Retrieval-Augmented Generation app that ingests PDFs/notes, chunks and embeds them into a vector store, and answers questions with citations.",
    stack: "Python, FastAPI, Hugging Face / Gemini API, Vector Store, Docker",
    status: "IDEA",
    isSuggested: true,
    resumeBullets: [
      "Developed a RAG Q&A system using chunked document embeddings and semantic retrieval with source citations.",
      "Containerized the FastAPI inference backend with Docker for reproducible deployment.",
    ],
  },
];

export const SEED_SPEAKING_PROMPTS = [
  { category: "SELF_INTRO", prompt: "Deliver a crisp 90-second self-introduction tailored for a Software/ML intern role." },
  { category: "SELF_INTRO", prompt: "Talk about your journey into B.Tech CSE (AI & ML) and what keeps you curious." },
  { category: "PROJECT", prompt: "Explain your best project: problem statement, architecture, hardest bug, and result." },
  { category: "PROJECT", prompt: "If you had two more weeks on your latest project, what would you improve?" },
  { category: "HR", prompt: "Tell me about yourself without reading from your resume." },
  { category: "HR", prompt: "Describe a failure or setback and what you changed afterward." },
  { category: "HR", prompt: "Why do you want to join an early-stage startup or engineering team as an intern?" },
  { category: "TECH", prompt: "Explain the difference between an array, hash map, and binary search tree in plain English." },
  { category: "TECH", prompt: "Explain overfitting vs underfitting to someone who has never coded." },
  { category: "TECH", prompt: "Walk through how a REST API request flows from React to Express and a database." },
];

export const SEED_PROFILE_CHECKLIST = [
  { title: "GitHub Profile README & Pinned Repos", category: "Profile", sortOrder: 1 },
  { title: "LinkedIn Headline, About & Skills", category: "Profile", sortOrder: 2 },
  { title: "Resume v1 (1-page ATS friendly)", category: "Resume", sortOrder: 3 },
  { title: "Resume v2 (Updated with ML + Full-Stack Projects)", category: "Resume", sortOrder: 4 },
  { title: "Personal Portfolio Website", category: "Portfolio", sortOrder: 5 },
];
