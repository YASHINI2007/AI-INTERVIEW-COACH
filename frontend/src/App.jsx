import { useEffect, useState } from "react";
import "./App.css";

/* =========================================================
   STORAGE HELPERS
   ========================================================= */

const normalizeEmail = (email = "") =>
  email.trim().toLowerCase();

const getUsers = () => {
  try {
    const newUsers =
      JSON.parse(
        localStorage.getItem("aiInterviewUsers")
      ) || {};

    const oldUsers =
      JSON.parse(
        localStorage.getItem("users")
      ) || [];

    /*
      OLD FORMAT:
      users = [
        {
          name,
          email,
          password
        }
      ]
    */

    if (Array.isArray(oldUsers)) {
      oldUsers.forEach((user) => {
        if (user?.email) {
          const cleanEmail =
            normalizeEmail(user.email);

          if (!newUsers[cleanEmail]) {
            newUsers[cleanEmail] = {
              ...user,
              email: cleanEmail,
            };
          }
        }
      });
    }

    localStorage.setItem(
      "aiInterviewUsers",
      JSON.stringify(newUsers)
    );

    return newUsers;
  } catch (error) {
    console.error(
      "Unable to load users:",
      error
    );

    return {};
  }
};

const getHistoryData = () => {
  try {
    const newHistory =
      JSON.parse(
        localStorage.getItem(
          "aiInterviewHistory"
        )
      ) || {};

    const oldHistory =
      JSON.parse(
        localStorage.getItem(
          "interviewHistory"
        )
      ) || [];

    /*
      OLD HISTORY ARRAY
      Convert into current-user history
      when possible.
    */

    if (
      Array.isArray(oldHistory) &&
      oldHistory.length > 0
    ) {
      const current =
        JSON.parse(
          localStorage.getItem(
            "aiInterviewCurrentUser"
          ) || "null"
        );

      if (current?.email) {
        const email =
          normalizeEmail(current.email);

        if (!newHistory[email]) {
          newHistory[email] =
            oldHistory;
        }
      }
    }

    return newHistory;
  } catch {
    return {};
  }
};

/* =========================================================
   INTERVIEW QUESTIONS
   ========================================================= */

const interviewQuestions = {
  IT: {
    Aptitude: [
      {
        id: "it-a-1",
        question:
          "What is 20% of 250?",
        options: [
          "25",
          "40",
          "50",
          "60",
        ],
        correctAnswer: "50",
        explanation:
          "20% of 250 = 250 × 20 / 100 = 50.",
      },
      {
        id: "it-a-2",
        question:
          "If a train travels 120 km in 2 hours, what is its speed?",
        options: [
          "40 km/h",
          "50 km/h",
          "60 km/h",
          "80 km/h",
        ],
        correctAnswer:
          "60 km/h",
        explanation:
          "Speed = Distance / Time = 120 / 2 = 60 km/h.",
      },
      {
        id: "it-a-3",
        question:
          "What is the next number: 2, 4, 8, 16, ?",
        options: [
          "20",
          "24",
          "32",
          "36",
        ],
        correctAnswer: "32",
        explanation:
          "Each number is multiplied by 2.",
      },
      {
        id: "it-a-4",
        question:
          "If 5 workers finish a job in 10 days, the same job generally takes how many days for 10 workers?",
        options: [
          "2 days",
          "5 days",
          "10 days",
          "20 days",
        ],
        correctAnswer:
          "5 days",
        explanation:
          "With twice the workers, the time becomes half, assuming equal productivity.",
      },
      {
        id: "it-a-5",
        question:
          "What is the average of 10, 20 and 30?",
        options: [
          "15",
          "20",
          "25",
          "30",
        ],
        correctAnswer: "20",
        explanation:
          "(10 + 20 + 30) / 3 = 20.",
      },
    ],

    Technical: [
      {
        id: "it-t-1",
        question:
          "Which language is mainly used to structure web pages?",
        options: [
          "HTML",
          "Python",
          "SQL",
          "Java",
        ],
        correctAnswer: "HTML",
        explanation:
          "HTML defines the structure of web pages.",
      },
      {
        id: "it-t-2",
        question:
          "Which data structure follows LIFO?",
        options: [
          "Queue",
          "Stack",
          "Array",
          "Graph",
        ],
        correctAnswer: "Stack",
        explanation:
          "Stack follows Last In, First Out.",
      },
      {
        id: "it-t-3",
        question:
          "Which protocol is commonly used for secure web communication?",
        options: [
          "HTTP",
          "FTP",
          "HTTPS",
          "SMTP",
        ],
        correctAnswer: "HTTPS",
        explanation:
          "HTTPS provides encrypted HTTP communication.",
      },
      {
        id: "it-t-4",
        question:
          "Which keyword is used to define a function in Python?",
        options: [
          "function",
          "func",
          "def",
          "define",
        ],
        correctAnswer: "def",
        explanation:
          "Python functions are defined using the def keyword.",
      },
      {
        id: "it-t-5",
        question:
          "Which SQL command is used to retrieve data?",
        options: [
          "GET",
          "SELECT",
          "FETCH",
          "OPEN",
        ],
        correctAnswer: "SELECT",
        explanation:
          "SELECT is used to retrieve records from a database.",
      },
    ],

    Coding: [
      {
        id: "it-c-1",
        question:
          "Which loop is commonly used when the number of iterations is known?",
        options: [
          "for loop",
          "switch",
          "if",
          "try",
        ],
        correctAnswer: "for loop",
        explanation:
          "A for loop is commonly used when iterations are known.",
      },
      {
        id: "it-c-2",
        question:
          "Which symbol represents equality comparison in JavaScript?",
        options: [
          "=",
          "==",
          "=>",
          ":=",
        ],
        correctAnswer: "==",
        explanation:
          "== compares values; === compares value and type.",
      },
      {
        id: "it-c-3",
        question:
          "What does an array store?",
        options: [
          "Only functions",
          "A collection of values",
          "Only strings",
          "Only numbers",
        ],
        correctAnswer:
          "A collection of values",
        explanation:
          "An array stores multiple values in an ordered collection.",
      },
      {
        id: "it-c-4",
        question:
          "Which algorithm is commonly used to find an item in a sorted array efficiently?",
        options: [
          "Linear Search",
          "Binary Search",
          "Bubble Sort",
          "DFS",
        ],
        correctAnswer:
          "Binary Search",
        explanation:
          "Binary search repeatedly divides a sorted search space.",
      },
      {
        id: "it-c-5",
        question:
          "What does HTML stand for?",
        options: [
          "Hyper Text Markup Language",
          "High Text Machine Language",
          "Hyperlink Text Management Language",
          "Home Tool Markup Language",
        ],
        correctAnswer:
          "Hyper Text Markup Language",
        explanation:
          "HTML stands for Hyper Text Markup Language.",
      },
    ],

    Project: [
      {
        id: "it-p-1",
        question:
          "What should you explain first when presenting a project?",
        options: [
          "Problem statement",
          "Code length",
          "Typing speed",
          "Laptop model",
        ],
        correctAnswer:
          "Problem statement",
        explanation:
          "Start with the problem your project solves.",
      },
      {
        id: "it-p-2",
        question:
          "Why should you explain your technology stack?",
        options: [
          "To show project implementation choices",
          "To increase presentation length",
          "To avoid questions",
          "It is not needed",
        ],
        correctAnswer:
          "To show project implementation choices",
        explanation:
          "The technology stack explains how the solution was built.",
      },
      {
        id: "it-p-3",
        question:
          "What is an important part of a project demo?",
        options: [
          "Showing the working solution",
          "Reading every line of code",
          "Avoiding questions",
          "Showing only the title",
        ],
        correctAnswer:
          "Showing the working solution",
        explanation:
          "A working demonstration helps interviewers understand the result.",
      },
      {
        id: "it-p-4",
        question:
          "What should you mention when discussing challenges?",
        options: [
          "The problem and how you solved it",
          "Only the deadline",
          "Only your team size",
          "Nothing",
        ],
        correctAnswer:
          "The problem and how you solved it",
        explanation:
          "Challenges demonstrate problem-solving ability.",
      },
      {
        id: "it-p-5",
        question:
          "What is a good way to explain your role in a team project?",
        options: [
          "Clearly describe your contribution",
          "Say the team did everything",
          "Avoid details",
          "Claim all work",
        ],
        correctAnswer:
          "Clearly describe your contribution",
        explanation:
          "Interviewers need to understand your individual contribution.",
      },
    ],

    HR: [
      {
        id: "it-h-1",
        question:
          "What is a good way to answer 'Tell me about yourself'?",
        options: [
          "Give a relevant professional summary",
          "Talk only about hobbies",
          "Give no answer",
          "Talk for an hour",
        ],
        correctAnswer:
          "Give a relevant professional summary",
        explanation:
          "Keep the introduction concise and relevant to the role.",
      },
      {
        id: "it-h-2",
        question:
          "What should you do when you do not know an answer?",
        options: [
          "Be honest and explain your approach",
          "Invent an answer",
          "Leave the interview",
          "Blame the interviewer",
        ],
        correctAnswer:
          "Be honest and explain your approach",
        explanation:
          "Honesty and problem-solving approach are valuable.",
      },
      {
        id: "it-h-3",
        question:
          "How should you respond to constructive feedback?",
        options: [
          "Listen and improve",
          "Argue immediately",
          "Ignore it",
          "Quit",
        ],
        correctAnswer:
          "Listen and improve",
        explanation:
          "Constructive feedback should be used for improvement.",
      },
      {
        id: "it-h-4",
        question:
          "What is important during an interview?",
        options: [
          "Clear communication",
          "Interrupting",
          "Avoiding eye contact",
          "Giving random answers",
        ],
        correctAnswer:
          "Clear communication",
        explanation:
          "Clear and confident communication helps interviewers understand you.",
      },
      {
        id: "it-h-5",
        question:
          "What is a good answer about career goals?",
        options: [
          "Explain realistic professional goals",
          "Say you have no goals",
          "Only mention salary",
          "Avoid answering",
        ],
        correctAnswer:
          "Explain realistic professional goals",
        explanation:
          "Career goals should be realistic and related to growth.",
      },
    ],
  },

  "Non-IT": {
    Aptitude: [
      {
        id: "non-a-1",
        question:
          "What is 25% of 200?",
        options: [
          "25",
          "40",
          "50",
          "75",
        ],
        correctAnswer: "50",
        explanation:
          "25% of 200 is 50.",
      },
      {
        id: "non-a-2",
        question:
          "What is the average of 10 and 30?",
        options: [
          "15",
          "20",
          "25",
          "40",
        ],
        correctAnswer: "20",
        explanation:
          "(10 + 30) / 2 = 20.",
      },
      {
        id: "non-a-3",
        question:
          "If a product costs ₹500 and gets a 10% discount, what is the final price?",
        options: [
          "₹450",
          "₹460",
          "₹480",
          "₹490",
        ],
        correctAnswer: "₹450",
        explanation:
          "10% of ₹500 is ₹50, so final price is ₹450.",
      },
      {
        id: "non-a-4",
        question:
          "What is the next number: 5, 10, 15, 20, ?",
        options: [
          "22",
          "25",
          "30",
          "35",
        ],
        correctAnswer: "25",
        explanation:
          "The sequence increases by 5.",
      },
      {
        id: "non-a-5",
        question:
          "If 4 pens cost ₹40, what is the cost of one pen?",
        options: [
          "₹5",
          "₹8",
          "₹10",
          "₹12",
        ],
        correctAnswer: "₹10",
        explanation:
          "₹40 / 4 = ₹10.",
      },
    ],

    Communication: [
      {
        id: "non-c-1",
        question:
          "Which is important for effective communication?",
        options: [
          "Active listening",
          "Interrupting",
          "Ignoring",
          "Speaking without clarity",
        ],
        correctAnswer:
          "Active listening",
        explanation:
          "Active listening improves understanding.",
      },
      {
        id: "non-c-2",
        question:
          "What should professional communication be?",
        options: [
          "Clear and respectful",
          "Aggressive",
          "Confusing",
          "Very informal",
        ],
        correctAnswer:
          "Clear and respectful",
        explanation:
          "Professional communication should be clear and respectful.",
      },
      {
        id: "non-c-3",
        question:
          "What should you do if you do not understand a question?",
        options: [
          "Politely ask for clarification",
          "Guess immediately",
          "Ignore it",
          "Leave",
        ],
        correctAnswer:
          "Politely ask for clarification",
        explanation:
          "Clarification avoids misunderstandings.",
      },
      {
        id: "non-c-4",
        question:
          "Which helps make a presentation effective?",
        options: [
          "Clear structure",
          "Reading randomly",
          "Speaking too fast",
          "Avoiding preparation",
        ],
        correctAnswer:
          "Clear structure",
        explanation:
          "A structured presentation is easier to follow.",
      },
      {
        id: "non-c-5",
        question:
          "What is active listening?",
        options: [
          "Paying attention and responding appropriately",
          "Waiting only for your turn",
          "Ignoring the speaker",
          "Changing the topic",
        ],
        correctAnswer:
          "Paying attention and responding appropriately",
        explanation:
          "Active listening involves attention and appropriate response.",
      },
    ],

    Domain: [
      {
        id: "non-d-1",
        question:
          "What should you do before answering a domain-specific question?",
        options: [
          "Understand the question",
          "Guess immediately",
          "Avoid answering",
          "Change the topic",
        ],
        correctAnswer:
          "Understand the question",
        explanation:
          "Understanding the question helps you provide a relevant answer.",
      },
      {
        id: "non-d-2",
        question:
          "Why is domain knowledge important?",
        options: [
          "It helps perform role-related tasks",
          "It replaces communication",
          "It is never needed",
          "Only for exams",
        ],
        correctAnswer:
          "It helps perform role-related tasks",
        explanation:
          "Domain knowledge supports job-related decision making.",
      },
      {
        id: "non-d-3",
        question:
          "How can you improve domain knowledge?",
        options: [
          "Practice and continuous learning",
          "Avoid reading",
          "Never ask questions",
          "Ignore industry changes",
        ],
        correctAnswer:
          "Practice and continuous learning",
        explanation:
          "Regular learning improves domain knowledge.",
      },
      {
        id: "non-d-4",
        question:
          "What should you do if you are unsure about a domain answer?",
        options: [
          "Be honest and explain what you know",
          "Invent facts",
          "Refuse to speak",
          "Change the topic",
        ],
        correctAnswer:
          "Be honest and explain what you know",
        explanation:
          "Honesty is better than inventing information.",
      },
      {
        id: "non-d-5",
        question:
          "Which is useful during a domain interview?",
        options: [
          "Practical examples",
          "Random answers",
          "No explanation",
          "Avoiding details",
        ],
        correctAnswer:
          "Practical examples",
        explanation:
          "Examples help demonstrate practical understanding.",
      },
    ],

    Situational: [
      {
        id: "non-s-1",
        question:
          "If a customer is unhappy, what should you do first?",
        options: [
          "Listen calmly",
          "Argue",
          "Ignore them",
          "End the conversation",
        ],
        correctAnswer:
          "Listen calmly",
        explanation:
          "Listening helps understand the customer's concern.",
      },
      {
        id: "non-s-2",
        question:
          "If you make a mistake at work, what should you do?",
        options: [
          "Accept it and work on correcting it",
          "Hide it",
          "Blame someone",
          "Ignore it",
        ],
        correctAnswer:
          "Accept it and work on correcting it",
        explanation:
          "Taking responsibility and correcting mistakes is professional.",
      },
      {
        id: "non-s-3",
        question:
          "If two tasks are urgent, what should you do?",
        options: [
          "Prioritize based on impact and deadline",
          "Ignore both",
          "Choose randomly",
          "Wait without action",
        ],
        correctAnswer:
          "Prioritize based on impact and deadline",
        explanation:
          "Prioritization helps manage competing tasks.",
      },
      {
        id: "non-s-4",
        question:
          "If a teammate needs help, what should you do?",
        options: [
          "Help when possible while managing your work",
          "Always ignore them",
          "Complain immediately",
          "Leave your job",
        ],
        correctAnswer:
          "Help when possible while managing your work",
        explanation:
          "Teamwork involves supporting others responsibly.",
      },
      {
        id: "non-s-5",
        question:
          "If you receive unclear instructions, what should you do?",
        options: [
          "Ask for clarification",
          "Guess everything",
          "Ignore the task",
          "Complain",
        ],
        correctAnswer:
          "Ask for clarification",
        explanation:
          "Clarification reduces errors.",
      },
    ],

    HR: [
      {
        id: "non-h-1",
        question:
          "What is a good way to introduce yourself?",
        options: [
          "Give a concise professional introduction",
          "Talk only about hobbies",
          "Say nothing",
          "Give unrelated information",
        ],
        correctAnswer:
          "Give a concise professional introduction",
        explanation:
          "A concise introduction gives relevant background.",
      },
      {
        id: "non-h-2",
        question:
          "How should you handle feedback?",
        options: [
          "Listen and improve",
          "Reject everything",
          "Argue",
          "Ignore it",
        ],
        correctAnswer:
          "Listen and improve",
        explanation:
          "Feedback can help improve performance.",
      },
      {
        id: "non-h-3",
        question:
          "What is important in a team?",
        options: [
          "Cooperation",
          "Conflict",
          "Ignoring others",
          "Competition only",
        ],
        correctAnswer:
          "Cooperation",
        explanation:
          "Cooperation supports effective teamwork.",
      },
      {
        id: "non-h-4",
        question:
          "How should you answer questions about strengths?",
        options: [
          "Give genuine strengths with examples",
          "Invent achievements",
          "Say no strengths",
          "Avoid answering",
        ],
        correctAnswer:
          "Give genuine strengths with examples",
        explanation:
          "Examples make your answer more credible.",
      },
      {
        id: "non-h-5",
        question:
          "What should you do before an interview?",
        options: [
          "Research the company and role",
          "Do no preparation",
          "Arrive late",
          "Ignore the job description",
        ],
        correctAnswer:
          "Research the company and role",
        explanation:
          "Preparation helps you understand the company and position.",
      },
    ],
  },
};

/* =========================================================
   APP
   ========================================================= */

function App() {
  /* AUTH */

  const [page, setPage] =
    useState("login");

  const [name, setName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [currentUser, setCurrentUser] =
    useState(null);

  const [error, setError] =
    useState("");

  const [showLoginPassword, setShowLoginPassword] =
    useState(false);

  const [showRegisterPassword, setShowRegisterPassword] =
    useState(false);

  /* ATS */

  const [resume, setResume] =
    useState(null);

  const [jobDescription, setJobDescription] =
    useState("");

  const [score, setScore] =
    useState(null);

  const [matchedSkills, setMatchedSkills] =
    useState([]);

  const [missingSkills, setMissingSkills] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  /* HISTORY */

  const [history, setHistory] =
    useState([]);

  /* INTERVIEW */

  const [interviewType, setInterviewType] =
    useState("");

  const [selectedRound, setSelectedRound] =
    useState("");

  const [currentQuestion, setCurrentQuestion] =
    useState(0);

  const [selectedAnswer, setSelectedAnswer] =
    useState("");

  const [showFeedback, setShowFeedback] =
    useState(false);

  const [interviewAnswers, setInterviewAnswers] =
    useState([]);

  const [interviewStarted, setInterviewStarted] =
    useState(false);

  const [interviewCompleted, setInterviewCompleted] =
    useState(false);

  const [interviewScore, setInterviewScore] =
    useState(0);

  const [exitConfirm, setExitConfirm] =
    useState(false);

  /* =======================================================
     RESTORE LOGIN
     ======================================================= */

  useEffect(() => {
    try {
      let savedUser =
        localStorage.getItem(
          "aiInterviewCurrentUser"
        );

      /*
        OLD KEY SUPPORT
      */

      if (!savedUser) {
        savedUser =
          localStorage.getItem(
            "currentUser"
          );
      }

      if (savedUser) {
        const user =
          JSON.parse(savedUser);

        if (user?.email) {
          setCurrentUser(user);

          loadHistory(user.email);

          setPage("home");
        }
      }
    } catch (error) {
      console.error(error);
    }
  }, []);

  /* =======================================================
     HISTORY
     ======================================================= */

  const loadHistory = (userEmail) => {
    const allHistory =
      getHistoryData();

    const cleanEmail =
      normalizeEmail(userEmail);

    setHistory(
      allHistory[cleanEmail] || []
    );
  };

  /* =======================================================
     CREATE ACCOUNT
     ======================================================= */

  const createAccount = () => {
    setError("");

    const cleanName =
      name.trim();

    const cleanEmail =
      normalizeEmail(email);

    const cleanPassword =
      password;

    if (!cleanName) {
      setError(
        "Please enter your name."
      );
      return;
    }

    if (!cleanEmail) {
      setError(
        "Please enter your email."
      );
      return;
    }

    if (
      !cleanEmail.includes("@") ||
      !cleanEmail.includes(".")
    ) {
      setError(
        "Please enter a valid email."
      );
      return;
    }

    if (!cleanPassword) {
      setError(
        "Please enter your password."
      );
      return;
    }

    if (cleanPassword.length < 6) {
      setError(
        "Password must contain at least 6 characters."
      );
      return;
    }

    const users =
      getUsers();

    if (users[cleanEmail]) {
      setError(
        "Account already exists. Please login."
      );
      return;
    }

    const newUser = {
      name: cleanName,
      email: cleanEmail,
      password: cleanPassword,
      createdAt:
        new Date().toLocaleDateString(),
    };

    users[cleanEmail] =
      newUser;

    localStorage.setItem(
      "aiInterviewUsers",
      JSON.stringify(users)
    );

    /*
      ALSO save old format
      for compatibility.
    */

    try {
      const oldUsers =
        JSON.parse(
          localStorage.getItem(
            "users"
          )
        ) || [];

      if (Array.isArray(oldUsers)) {
        oldUsers.push(newUser);

        localStorage.setItem(
          "users",
          JSON.stringify(oldUsers)
        );
      }
    } catch {}

    setName("");
    setPassword("");

    setShowRegisterPassword(false);

    setError("");

    alert(
      "Account created successfully! 🎉"
    );

    setPage("login");
  };

  /* =======================================================
     LOGIN
     ======================================================= */

  const login = () => {
    setError("");

    const cleanEmail =
      normalizeEmail(email);

    const cleanPassword =
      password;

    if (
      !cleanEmail ||
      !cleanPassword
    ) {
      setError(
        "Please enter email and password."
      );
      return;
    }

    const users =
      getUsers();

    const user =
      users[cleanEmail];

    if (!user) {
      setError(
        "Account not found. Please create an account first."
      );
      return;
    }

    if (
      String(user.password) !==
      String(cleanPassword)
    ) {
      setError(
        "Incorrect password. Please try again."
      );
      return;
    }

    localStorage.setItem(
      "aiInterviewCurrentUser",
      JSON.stringify(user)
    );

    /*
      OLD KEY ALSO UPDATED
    */

    localStorage.setItem(
      "currentUser",
      JSON.stringify(user)
    );

    setCurrentUser(user);

    loadHistory(user.email);

    setEmail("");
    setPassword("");

    setShowLoginPassword(false);

    setError("");

    setPage("home");
  };

  /* =======================================================
     LOGOUT
     ======================================================= */

  const logout = () => {
    localStorage.removeItem(
      "aiInterviewCurrentUser"
    );

    localStorage.removeItem(
      "currentUser"
    );

    setCurrentUser(null);

    setHistory([]);

    setPage("login");

    setEmail("");
    setPassword("");
    setError("");
  };

  /* =======================================================
     ATS
     ======================================================= */

  const checkATS = async () => {
    if (!resume) {
      setError(
        "Please upload your resume PDF."
      );
      return;
    }

    if (
      jobDescription.trim() === ""
    ) {
      setError(
        "Please enter the job description."
      );
      return;
    }

    setError("");
    setLoading(true);
    setScore(null);

    const formData =
      new FormData();

    formData.append(
      "resume",
      resume
    );

    formData.append(
      "jobDescription",
      jobDescription
    );

    try {
      const response =
        await fetch(
          "http://127.0.0.1:5000/ats-check",
          {
            method: "POST",
            body: formData,
          }
        );

      const text =
        await response.text();

      let data;

      try {
        data =
          JSON.parse(text);
      } catch {
        throw new Error(
          "Invalid response from Flask server."
        );
      }

      if (!response.ok) {
        throw new Error(
          data.error ||
          "ATS check failed."
        );
      }

      setScore(data.score);

      setMatchedSkills(
        data.matchedSkills || []
      );

      setMissingSkills(
        data.missingSkills || []
      );

      /* SAVE ATS HISTORY */

      if (currentUser) {
        const allHistory =
          getHistoryData();

        const cleanEmail =
          normalizeEmail(
            currentUser.email
          );

        if (!allHistory[cleanEmail]) {
          allHistory[cleanEmail] =
            [];
        }

        allHistory[cleanEmail].unshift({
          id: Date.now(),
          date:
            new Date().toLocaleString(),
          score: data.score,
          resume: resume.name,
          jobDescription:
            jobDescription.substring(
              0,
              80
            ) + "...",
        });

        localStorage.setItem(
          "aiInterviewHistory",
          JSON.stringify(
            allHistory
          )
        );

        setHistory(
          allHistory[cleanEmail]
        );
      }
    } catch (error) {
      console.error(error);

      setError(
        error.message ||
        "Unable to connect to Flask server."
      );
    } finally {
      setLoading(false);
    }
  };

  /* =======================================================
     INTERVIEW
     ======================================================= */

  const chooseInterviewType = (
    type
  ) => {
    setInterviewType(type);

    setSelectedRound("");

    setCurrentQuestion(0);

    setSelectedAnswer("");

    setShowFeedback(false);

    setInterviewAnswers([]);

    setInterviewCompleted(false);
  };

  const startRound = (
    round
  ) => {
    setSelectedRound(round);

    setCurrentQuestion(0);

    setSelectedAnswer("");

    setShowFeedback(false);

    setInterviewAnswers([]);

    setInterviewCompleted(false);

    setInterviewScore(0);

    setInterviewStarted(true);
  };

  const questions =
    interviewType &&
    selectedRound
      ? interviewQuestions[
          interviewType
        ]?.[selectedRound] || []
      : [];

  const currentQ =
    questions[
      currentQuestion
    ];

  const nextQuestion = () => {
    if (!selectedAnswer) {
      alert(
        "Please select an answer."
      );
      return;
    }

    if (!currentQ) return;

    const answerData = {
      questionId:
        currentQ.id,

      question:
        currentQ.question,

      answer:
        selectedAnswer,

      correctAnswer:
        currentQ.correctAnswer,

      isCorrect:
        selectedAnswer ===
        currentQ.correctAnswer,
    };

    if (!showFeedback) {
      setInterviewAnswers(
        (prev) => [
          ...prev,
          answerData,
        ]
      );

      setShowFeedback(true);

      return;
    }

    const latestAnswers = [
      ...interviewAnswers,
      answerData,
    ];

    if (
      currentQuestion <
      questions.length - 1
    ) {
      setInterviewAnswers(
        latestAnswers
      );

      setCurrentQuestion(
        (prev) => prev + 1
      );

      setSelectedAnswer("");

      setShowFeedback(false);
    } else {
      finishInterview(
        latestAnswers
      );
    }
  };

  const finishInterview = (
    answers
  ) => {
    const finalAnswers =
      answers || interviewAnswers;

    const finalScore =
      finalAnswers.filter(
        (item) =>
          item.isCorrect
      ).length;

    setInterviewScore(
      finalScore
    );

    setInterviewAnswers(
      finalAnswers
    );

    setInterviewStarted(
      false
    );

    setInterviewCompleted(
      true
    );

    /* SAVE INTERVIEW HISTORY */

    if (currentUser) {
      const allHistory =
        getHistoryData();

      const cleanEmail =
        normalizeEmail(
          currentUser.email
        );

      if (!allHistory[cleanEmail]) {
        allHistory[cleanEmail] =
          [];
      }

      allHistory[cleanEmail].unshift({
        id: Date.now(),
        type: "Interview",
        date:
          new Date().toLocaleString(),
        round: selectedRound,
        interviewType:
          interviewType,
        score:
          finalScore,
        total:
          finalAnswers.length,
      });

      localStorage.setItem(
        "aiInterviewHistory",
        JSON.stringify(
          allHistory
        )
      );

      setHistory(
        allHistory[cleanEmail]
      );
    }
  };

  const resetInterview = () => {
    setInterviewStarted(false);

    setInterviewCompleted(false);

    setInterviewType("");

    setSelectedRound("");

    setCurrentQuestion(0);

    setSelectedAnswer("");

    setShowFeedback(false);

    setInterviewAnswers([]);

    setInterviewScore(0);

    setExitConfirm(false);
  };

  const exitInterview = () => {
    resetInterview();

    setPage("home");
  };

  /* =======================================================
     NAVIGATION
     ======================================================= */

  const goToPage = (
    target
  ) => {
    if (interviewStarted) {
      setExitConfirm(true);
      return;
    }

    setPage(target);

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  };

  /* =======================================================
     LOGIN PAGE
     ======================================================= */

  if (page === "login") {
    return (
      <div className="auth-page">

        <div className="auth-card">

          <div className="auth-icon">
            🎯
          </div>

          <h1>
            Welcome Back
          </h1>

          <p className="auth-subtitle">
            Login to your AI Interview Coach
          </p>

          {error && (
            <div className="error-message">
              ⚠️ {error}
            </div>
          )}

          <input
            type="email"
            placeholder="Email"
            value={email}
            autoComplete="email"
            onChange={(e) => {
              setEmail(
                e.target.value
              );
              setError("");
            }}
          />

          <div className="password-wrapper">

            <input
              type={
                showLoginPassword
                  ? "text"
                  : "password"
              }
              placeholder="Password"
              value={password}
              autoComplete="current-password"
              onChange={(e) => {
                setPassword(
                  e.target.value
                );
                setError("");
              }}
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowLoginPassword(
                  (prev) => !prev
                )
              }
            >
              {showLoginPassword
                ? "🙈"
                : "👁️"}
            </button>

          </div>

          <button
            type="button"
            className="primary-button full-button"
            onClick={login}
          >
            🔐 Login
          </button>

          <p className="switch-text">
            Don't have an account?
          </p>

          <button
            type="button"
            className="outline-button full-button"
            onClick={() => {
              setPage("register");
              setError("");
              setPassword("");
            }}
          >
            Create Account
          </button>

        </div>

      </div>
    );
  }

  /* =======================================================
     REGISTER PAGE
     ======================================================= */

  if (page === "register") {
    return (
      <div className="auth-page">

        <div className="auth-card">

          <div className="auth-icon">
            🎯
          </div>

          <h1>
            Create Account
          </h1>

          <p className="auth-subtitle">
            Start your AI interview preparation
          </p>

          {error && (
            <div className="error-message">
              ⚠️ {error}
            </div>
          )}

          <input
            type="text"
            placeholder="Full Name"
            value={name}
            autoComplete="name"
            onChange={(e) => {
              setName(
                e.target.value
              );
              setError("");
            }}
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            autoComplete="email"
            onChange={(e) => {
              setEmail(
                e.target.value
              );
              setError("");
            }}
          />

          <div className="password-wrapper">

            <input
              type={
                showRegisterPassword
                  ? "text"
                  : "password"
              }
              placeholder="Password"
              value={password}
              autoComplete="new-password"
              onChange={(e) => {
                setPassword(
                  e.target.value
                );
                setError("");
              }}
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowRegisterPassword(
                  (prev) => !prev
                )
              }
            >
              {showRegisterPassword
                ? "🙈"
                : "👁️"}
            </button>

          </div>

          <button
            type="button"
            className="primary-button full-button"
            onClick={
              createAccount
            }
          >
            🚀 Create Account
          </button>

          <p className="switch-text">
            Already have an account?
          </p>

          <button
            type="button"
            className="outline-button full-button"
            onClick={() => {
              setPage("login");
              setError("");
              setName("");
              setPassword("");
            }}
          >
            Login
          </button>

        </div>

      </div>
    );
  }

  /* =======================================================
     MAIN APP
     ======================================================= */

  return (
    <div className="app">

      {/* NAVBAR */}

      <nav className="navbar">

        <button
          className="logo"
          onClick={() =>
            goToPage("home")
          }
        >
          🎯{" "}
          <span>
            AI Interview Coach
          </span>
        </button>

        <div className="nav-links">

          <button
            onClick={() =>
              goToPage("home")
            }
          >
            Home
          </button>

          <button
            onClick={() =>
              goToPage("ats")
            }
          >
            ATS Analyzer
          </button>

          <button
            onClick={() =>
              goToPage("interview")
            }
          >
            Mock Interview
          </button>

          <button
            onClick={() =>
              goToPage("history")
            }
          >
            History
          </button>

        </div>

        <div className="user-area">

          <span>
            Hi, {currentUser?.name}
          </span>

          <button
            className="logout-button"
            onClick={logout}
          >
            Logout
          </button>

        </div>

      </nav>

      {/* ===================================================
          HOME PAGE
          =================================================== */}

      {page === "home" && (

        <main className="container">

          <section className="hero">

            <div className="hero-content">

              <div className="badge">
                ✨ AI Powered Interview Preparation
              </div>

              <h1>
                Build Your Resume.
                <br />
                <span>
                  Prepare For Success.
                </span>
              </h1>

              <p>
                Analyze your resume,
                identify skill gaps and
                prepare for interviews
                with AI.
              </p>

              <div className="hero-buttons">

                <button
                  className="primary-button"
                  onClick={() =>
                    goToPage("ats")
                  }
                >
                  📄 Analyze Resume →
                </button>

                <button
                  className="secondary-button"
                  onClick={() =>
                    goToPage("interview")
                  }
                >
                  🎤 Start Mock Interview
                </button>

              </div>

            </div>

          </section>

          <section className="dashboard">

            <div className="dashboard-title">

              <span>
                YOUR DASHBOARD
              </span>

              <h2>
                Track your
                <br />
                interview preparation.
              </h2>

            </div>

            <div className="dashboard-grid">

              <div className="dashboard-card">

                <div className="dashboard-icon">
                  📄
                </div>

                <h3>
                  {history.length}
                </h3>

                <p>
                  Analyses
                </p>

              </div>

              <div className="dashboard-card">

                <div className="dashboard-icon">
                  🎯
                </div>

                <h3>
                  {score === null
                    ? "--"
                    : `${score}%`}
                </h3>

                <p>
                  ATS Score
                </p>

              </div>

              <div className="dashboard-card">

                <div className="dashboard-icon">
                  🧠
                </div>

                <h3>
                  5
                </h3>

                <p>
                  Interview Rounds
                </p>

              </div>

              <div className="dashboard-card">

                <div className="dashboard-icon">
                  🏆
                </div>

                <h3>
                  Active
                </h3>

                <p>
                  Preparation
                </p>

              </div>

            </div>

          </section>

        </main>
      )}

      {/* ===================================================
          ATS PAGE
          =================================================== */}

      {page === "ats" && (

        <main className="container">

          <button
            className="back-button"
            onClick={() =>
              goToPage("home")
            }
          >
            ← Back to Home
          </button>

          <div className="page-heading">

            <span>
              ATS ANALYZER
            </span>

            <h1>
              Analyze Your Resume
            </h1>

            <p>
              Upload your resume and
              compare it with the job
              description.
            </p>

          </div>

          <section className="analyzer-section">

            <div className="analyzer-card">

              <h2>
                📄 ATS Resume Analyzer
              </h2>

              <p>
                Upload your resume PDF
                and enter the job
                description.
              </p>

              <label>
                Upload Resume PDF
              </label>

              <input
                type="file"
                accept=".pdf"
                onChange={(e) => {
                  setResume(
                    e.target.files[0]
                  );
                  setScore(null);
                  setError("");
                }}
              />

              {resume && (
                <p>
                  Selected:
                  <strong>
                    {" "}
                    {resume.name}
                  </strong>
                </p>
              )}

              <label>
                Job Description
              </label>

              <textarea
                rows="8"
                placeholder="Paste job description here..."
                value={
                  jobDescription
                }
                onChange={(e) => {
                  setJobDescription(
                    e.target.value
                  );
                  setError("");
                }}
              />

              {error && (
                <div className="error-message">
                  ⚠️ {error}
                </div>
              )}

              <button
                className="primary-button"
                onClick={checkATS}
                disabled={loading}
              >
                {loading
                  ? "Analyzing..."
                  : "🚀 Check ATS Score"}
              </button>

              {score !== null && (

                <div className="result-box">

                  <h2>
                    ATS Score
                  </h2>

                  <div className="big-score">
                    {score}%
                  </div>

                  <div className="skills">

                    <div>

                      <h3>
                        ✅ Matched Skills
                      </h3>

                      {matchedSkills.length ===
                      0 ? (
                        <p>
                          No matching skills
                          found.
                        </p>
                      ) : (
                        <ul>
                          {matchedSkills.map(
                            (
                              skill,
                              index
                            ) => (
                              <li
                                key={
                                  index
                                }
                              >
                                {skill}
                              </li>
                            )
                          )}
                        </ul>
                      )}

                    </div>

                    <div>

                      <h3>
                        ⚠️ Missing Skills
                      </h3>

                      {missingSkills.length ===
                      0 ? (
                        <p>
                          No major missing
                          skills.
                        </p>
                      ) : (
                        <ul>
                          {missingSkills.map(
                            (
                              skill,
                              index
                            ) => (
                              <li
                                key={
                                  index
                                }
                              >
                                {skill}
                              </li>
                            )
                          )}
                        </ul>
                      )}

                    </div>

                  </div>

                </div>

              )}

            </div>

          </section>

        </main>
      )}

      {/* ===================================================
          INTERVIEW PAGE
          =================================================== */}

      {page === "interview" && (

        <main className="container">

          <div className="interview-top">

            <button
              className="back-button"
              onClick={() =>
                goToPage("home")
              }
            >
              ← Back to Home
            </button>

            <button
              className="danger-button"
              onClick={() => {
                if (
                  interviewStarted
                ) {
                  setExitConfirm(
                    true
                  );
                } else {
                  resetInterview();
                  goToPage("home");
                }
              }}
            >
              🚪 Exit
            </button>

          </div>

          <div className="page-heading">

            <span>
              MOCK INTERVIEW
            </span>

            <h1>
              AI Interview Coach
            </h1>

            <p>
              Practice questions and
              improve your interview
              confidence.
            </p>

          </div>

          {!interviewType && (

            <div className="interview-card">

              <h2>
                Select Interview Type
              </h2>

              <div className="interview-type-list">

                <button
                  className="interview-type-btn"
                  onClick={() =>
                    chooseInterviewType(
                      "IT"
                    )
                  }
                >
                  <span className="interview-type-icon">
                    💻
                  </span>

                  <span>
                    IT Interview
                  </span>
                </button>

                <button
                  className="interview-type-btn"
                  onClick={() =>
                    chooseInterviewType(
                      "Non-IT"
                    )
                  }
                >
                  <span className="interview-type-icon">
                    🏢
                  </span>

                  <span>
                    Non-IT Interview
                  </span>
                </button>

              </div>

            </div>
          )}

          {interviewType &&
            !interviewStarted &&
            !interviewCompleted && (

              <div className="interview-card">

                <div className="interview-top">

                  <strong>
                    {interviewType} Interview
                  </strong>

                  <span>
                    Select a round
                  </span>

                </div>

                <div className="round-grid">

                  {Object.keys(
                    interviewQuestions[
                      interviewType
                    ]
                  ).map(
                    (round) => (
                      <button
                        key={round}
                        className="round-button"
                        onClick={() =>
                          startRound(
                            round
                          )
                        }
                      >
                        {round ===
                          "Aptitude" &&
                          "🧠 "}
                        {round ===
                          "Technical" &&
                          "⚙️ "}
                        {round ===
                          "Coding" &&
                          "💻 "}
                        {round ===
                          "Project" &&
                          "📁 "}
                        {round ===
                          "Communication" &&
                          "🗣️ "}
                        {round ===
                          "Domain" &&
                          "📚 "}
                        {round ===
                          "Situational" &&
                          "🎭 "}
                        {round ===
                          "HR" &&
                          "👥 "}

                        {round}

                        <small>
                          5 Questions
                        </small>
                      </button>
                    )
                  )}

                </div>

                <button
                  className="back-button"
                  onClick={() => {
                    setInterviewType("");
                  }}
                >
                  ← Change Type
                </button>

              </div>
            )}

          {interviewStarted &&
            currentQ && (

              <div className="interview-card">

                <div className="interview-top">

                  <div>
                    <strong>
                      {interviewType} Interview
                    </strong>

                    <span>
                      {" "}
                      • {selectedRound}
                    </span>
                  </div>

                  <button
                    className="danger-button"
                    onClick={() =>
                      setExitConfirm(
                        true
                      )
                    }
                  >
                    🚪 Exit Interview
                  </button>

                </div>

                <div className="progress-bar">

                  <div
                    className="progress-fill"
                    style={{
                      width: `${
                        ((currentQuestion +
                          1) /
                          questions.length) *
                        100
                      }%`,
                    }}
                  />

                </div>

                <p>
                  Question{" "}
                  {currentQuestion + 1}{" "}
                  of{" "}
                  {questions.length}
                </p>

                <div className="question-box">

                  <h2>
                    {currentQ.question}
                  </h2>

                  <div className="options">

                    {currentQ.options.map(
                      (option) => (

                        <button
                          key={option}
                          className={`option ${
                            selectedAnswer ===
                            option
                              ? "selected"
                              : ""
                          }`}
                          onClick={() =>
                            !showFeedback &&
                            setSelectedAnswer(
                              option
                            )
                          }
                        >
                          {option}
                        </button>

                      )
                    )}

                  </div>

                </div>

                {showFeedback && (

                  <div
                    className={`feedback ${
                      selectedAnswer ===
                      currentQ.correctAnswer
                        ? "correct"
                        : "incorrect"
                    }`}
                  >

                    <h3>
                      {selectedAnswer ===
                      currentQ.correctAnswer
                        ? "✅ Correct!"
                        : "❌ Incorrect"}
                    </h3>

                    <p>
                      Correct Answer:{" "}
                      <strong>
                        {
                          currentQ.correctAnswer
                        }
                      </strong>
                    </p>

                    <p>
                      {
                        currentQ.explanation
                      }
                    </p>

                  </div>

                )}

                <div className="interview-actions">

                  <button
                    className="primary-button"
                    onClick={
                      nextQuestion
                    }
                  >
                    {!showFeedback
                      ? "Submit Answer"
                      : currentQuestion <
                        questions.length -
                          1
                      ? "Next Question →"
                      : "Finish Interview"}
                  </button>

                  <button
                    className="danger-button"
                    onClick={() =>
                      setExitConfirm(
                        true
                      )
                    }
                  >
                    Exit
                  </button>

                </div>

              </div>
            )}

          {interviewCompleted && (

            <div className="completion">

              <div className="success-icon">
                🎉
              </div>

              <h1>
                Interview Completed!
              </h1>

              <p>
                Great job,{" "}
                {currentUser?.name}!
              </p>

              <div className="final-score">

                {interviewScore}
                /
                {interviewAnswers.length}

              </div>

              <p>
                You answered{" "}
                {interviewScore}{" "}
                questions correctly.
              </p>

              <button
                className="primary-button"
                onClick={() => {
                  resetInterview();
                }}
              >
                🔄 Try Another Round
              </button>

              <button
                className="secondary-button"
                onClick={() =>
                  goToPage("home")
                }
              >
                ← Back to Home
              </button>

            </div>
          )}

        </main>
      )}

      {/* ===================================================
          HISTORY PAGE
          =================================================== */}

      {page === "history" && (

        <main className="container">

          <button
            className="back-button"
            onClick={() =>
              goToPage("home")
            }
          >
            ← Back to Home
          </button>

          <div className="page-heading">

            <span>
              YOUR ACCOUNT
            </span>

            <h1>
              Analysis History
            </h1>

            <p>
              Your previous ATS and
              interview results.
            </p>

          </div>

          <section className="history-section">

            <div className="history-card">

              {history.length === 0 ? (

                <div className="empty-history">

                  <div>
                    📋
                  </div>

                  <h3>
                    No history yet
                  </h3>

                  <p>
                    Complete an ATS
                    analysis or mock
                    interview.
                  </p>

                </div>

              ) : (

                <div className="history-list">

                  {history.map(
                    (item) => (

                      <div
                        className="history-item"
                        key={item.id}
                      >

                        <div>

                          <h3>
                            {item.type ===
                            "Interview"
                              ? "🎤 "
                              : "📄 "}

                            {item.type ===
                            "Interview"
                              ? `${item.interviewType} - ${item.round}`
                              : item.resume}
                          </h3>

                          <p>
                            {item.date}
                          </p>

                          {item.type ===
                            "Interview" ? (
                            <small>
                              Interview Score:{" "}
                              {item.score}/
                              {item.total}
                            </small>
                          ) : (
                            <small>
                              {item.jobDescription}
                            </small>
                          )}

                        </div>

                        <div className="history-score">

                          {item.type ===
                          "Interview"
                            ? `${item.score}/${item.total}`
                            : `${item.score}%`}

                        </div>

                      </div>

                    )
                  )}

                </div>
              )}

            </div>

          </section>

        </main>
      )}

      {/* ===================================================
          EXIT MODAL
          =================================================== */}

      {exitConfirm && (

        <div className="exit-overlay">

          <div className="exit-modal">

            <div className="exit-modal-icon">
              🚪
            </div>

            <h2>
              Exit Interview?
            </h2>

            <p>
              Your current interview
              progress will not be
              completed if you leave.
            </p>

            <div className="exit-modal-actions">

              <button
                className="secondary-button"
                onClick={() =>
                  setExitConfirm(
                    false
                  )
                }
              >
                Stay
              </button>

              <button
                className="danger-button"
                onClick={
                  exitInterview
                }
              >
                Exit Interview
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default App;