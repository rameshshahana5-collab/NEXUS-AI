import { useState } from "react";

const API_URL = "https://nexus-ai-backend-1nxf.onrender.com";

// RESUME SCORE CALCULATION
function calculateResumeScore(resumeText, totalSkills) {
  const text = resumeText.toLowerCase();

  const sections = [
    {
      name: "Professional Summary",
      keywords: ["professional summary", "summary", "objective"]
    },
    {
      name: "Education",
      keywords: ["education", "academic background"]
    },
    {
      name: "Technical Skills",
      keywords: ["technical skills", "skills"]
    },
    {
      name: "Projects",
      keywords: ["projects", "project experience"]
    },
    {
      name: "Experience",
      keywords: ["experience", "internship", "work history"]
    },
    {
      name: "Certifications",
      keywords: ["certifications", "certificates"]
    }
  ];

  const detectedSections = sections.filter((section) =>
    section.keywords.some((keyword) => text.includes(keyword))
  );

  const missingSections = sections.filter(
    (section) => !detectedSections.includes(section)
  );

  const sectionScore = detectedSections.length * 10;
  const skillScore = Math.min(totalSkills * 2, 30);

  const wordCount = resumeText.trim().split(/\s+/).filter(Boolean).length;

  let lengthScore = 0;

  if (wordCount >= 150) {
    lengthScore = 10;
  } else if (wordCount >= 80) {
    lengthScore = 6;
  } else {
    lengthScore = 3;
  }

  const score = Math.min(
    100,
    sectionScore + skillScore + lengthScore
  );

  const suggestions = [];

  if (missingSections.length > 0) {
    suggestions.push(
      `Consider adding these sections: ${missingSections
        .map((s) => s.name)
        .join(", ")}.`
    );
  }

  if (totalSkills < 10) {
    suggestions.push(
      "Add relevant technical skills that accurately reflect your abilities."
    );
  }

  if (wordCount < 150) {
    suggestions.push(
      "Consider adding more details about your education, projects and achievements."
    );
  }

  if (!text.includes("github")) {
    suggestions.push(
      "Consider including your GitHub profile if you have one."
    );
  }

  if (!text.includes("project")) {
    suggestions.push(
      "Add relevant academic or personal projects to demonstrate your skills."
    );
  }

  if (suggestions.length === 0) {
    suggestions.push(
      "Your resume contains several important sections. Continue updating it with relevant achievements."
    );
  }

  return {
    score,
    detectedSections,
    missingSections,
    suggestions,
    wordCount
  };
}

// CAREER RECOMMENDATION DATASET
const careers = [
  {
    title: "AI / Machine Learning Engineer",
    description:
      "Build intelligent systems, train machine learning models and develop AI-powered applications.",
    skills: [
      "python",
      "machine learning",
      "deep learning",
      "artificial intelligence",
      "tensorflow",
      "pytorch",
      "scikit-learn",
      "nlp",
      "sql"
    ],
    roadmap: [
      "Strengthen Python programming",
      "Learn mathematics and statistics fundamentals",
      "Study machine learning algorithms",
      "Practice with Scikit-learn",
      "Explore TensorFlow or PyTorch",
      "Build AI and machine learning projects"
    ]
  },
  {
    title: "Python Developer",
    description:
      "Develop backend applications, APIs and automation tools using Python.",
    skills: [
      "python",
      "fastapi",
      "flask",
      "django",
      "sql",
      "mongodb",
      "git",
      "github"
    ],
    roadmap: [
      "Improve Python fundamentals",
      "Learn object-oriented programming",
      "Practice FastAPI or Django",
      "Understand databases and SQL",
      "Learn API development",
      "Build and publish backend projects"
    ]
  },
  {
    title: "Full-Stack Developer",
    description:
      "Build complete web applications by working with frontend and backend technologies.",
    skills: [
      "html",
      "css",
      "javascript",
      "react",
      "node.js",
      "fastapi",
      "sql",
      "mongodb",
      "git"
    ],
    roadmap: [
      "Learn HTML and CSS",
      "Improve JavaScript fundamentals",
      "Learn React",
      "Understand backend development",
      "Practice database integration",
      "Build full-stack applications"
    ]
  },
  {
    title: "Data Analyst",
    description:
      "Analyse data, discover patterns and communicate insights to support decisions.",
    skills: [
      "python",
      "sql",
      "pandas",
      "numpy",
      "excel",
      "power bi",
      "tableau",
      "machine learning"
    ],
    roadmap: [
      "Learn Excel",
      "Practice SQL queries",
      "Learn Python for data analysis",
      "Explore Pandas and NumPy",
      "Create dashboards using Power BI",
      "Build data analysis projects"
    ]
  },
  {
    title: "Software Developer",
    description:
      "Design, develop and maintain software applications using programming languages.",
    skills: [
      "python",
      "java",
      "c",
      "c++",
      "javascript",
      "git",
      "github",
      "sql"
    ],
    roadmap: [
      "Strengthen programming fundamentals",
      "Learn data structures and algorithms",
      "Practice problem solving",
      "Understand object-oriented programming",
      "Learn Git and GitHub",
      "Build software projects"
    ]
  }
];

// CAREER RECOMMENDATION FUNCTION
function getCareerRecommendations(skillsFound) {
  const foundSkills = Object.values(skillsFound || {})
    .flat()
    .filter((skill) => typeof skill === "string")
    .map((skill) => skill.toLowerCase().trim());

  return careers
    .map((career) => {
      const matchedSkills = career.skills.filter((skill) =>
        foundSkills.includes(skill)
      );

      const missingSkills = career.skills.filter(
        (skill) => !foundSkills.includes(skill)
      );

      const matchPercentage = Math.round(
        (matchedSkills.length / career.skills.length) * 100
      );

      return {
        ...career,
        matchedSkills,
        missingSkills,
        matchPercentage
      };
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage)
    .slice(0, 3);
}

function App() {
  const [page, setPage] = useState("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [token, setToken] = useState(
    localStorage.getItem("nexus_token") || ""
  );

  const [file, setFile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [analysis, setAnalysis] = useState(null);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // FORMAT SKILL NAMES
  const formatSkill = (skill) => {
    const specialNames = {
      "vs code": "VS Code",
      github: "GitHub",
      javascript: "JavaScript",
      html: "HTML",
      css: "CSS",
      sql: "SQL",
      mongodb: "MongoDB",
      fastapi: "FastAPI",
      python: "Python",
      java: "Java",
      "c++": "C++",
      c: "C"
    };

    return (
      specialNames[skill.toLowerCase()] ||
      skill.replace(/\b\w/g, (char) => char.toUpperCase())
    );
  };

  // REGISTER
  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Registration failed");
      }

      setMessage("Registration successful! Please login.");
      setPage("login");
    } catch (error) {
      setMessage(error.message);
    }

    setLoading(false);
  };

  // LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Login failed");
      }

      localStorage.setItem("nexus_token", data.access_token);

      setToken(data.access_token);
      setPage("dashboard");
      setMessage("Login successful!");
    } catch (error) {
      setMessage(error.message);
    }

    setLoading(false);
  };

  // RESUME UPLOAD AND ANALYSIS
  const handleUpload = async (e) => {
    e.preventDefault();

    if (!file) {
      setMessage("Please select a resume first.");
      return;
    }

    setLoading(true);
    setMessage("Uploading resume...");
    setAnalysis(null);
    setResumeText("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      // UPLOAD RESUME
      const uploadResponse = await fetch(
        `${API_URL}/upload-resume`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      );

      const uploadData = await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(
          uploadData.detail || "Resume upload failed"
        );
      }

      const extractedText = uploadData.extracted_text;

      setResumeText(extractedText);
      setMessage("Resume uploaded! Analysing your skills...");

      // ANALYSE RESUME
      const analysisResponse = await fetch(
        `${API_URL}/analyze-resume`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            resume_text: extractedText
          })
        }
      );

      const analysisData = await analysisResponse.json();

      if (!analysisResponse.ok) {
        throw new Error(
          analysisData.detail || "Resume analysis failed"
        );
      }

      setAnalysis(analysisData);
      setMessage("Resume analysis completed successfully!");
    } catch (error) {
      setMessage(error.message);
    }

    setLoading(false);
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("nexus_token");

    setToken("");
    setPage("login");
    setFile(null);
    setResumeText("");
    setAnalysis(null);
    setMessage("Logged out successfully.");
  };

  // LOGIN AND REGISTER PAGE
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-5">
        <div className="w-full max-w-md bg-slate-900 p-8 rounded-2xl shadow-xl">
          <h1 className="text-4xl font-bold text-center text-cyan-400">
            NEXUS AI
          </h1>

          <p className="text-center text-gray-400 mt-2 mb-8">
            AI Powered Career Intelligence Platform
          </p>

          <h2 className="text-2xl font-semibold text-white mb-6">
            {page === "login" ? "Welcome Back" : "Create Account"}
          </h2>

          <form
            onSubmit={
              page === "login"
                ? handleLogin
                : handleRegister
            }
            className="space-y-4"
          >
            {page === "register" && (
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full p-3 rounded-lg bg-slate-800 text-white"
              />
            )}

            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full p-3 rounded-lg bg-slate-800 text-white"
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full p-3 rounded-lg bg-slate-800 text-white"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-cyan-500 hover:bg-cyan-600 text-black font-bold p-3 rounded-lg"
            >
              {loading
                ? "Please wait..."
                : page === "login"
                ? "Login"
                : "Register"}
            </button>
          </form>

          <p className="text-center text-gray-400 mt-6">
            {page === "login"
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              onClick={() => {
                setPage(page === "login" ? "register" : "login");
                setMessage("");
              }}
              className="text-cyan-400 ml-2"
            >
              {page === "login" ? "Register" : "Login"}
            </button>
          </p>

          {message && (
            <p className="text-center text-yellow-400 mt-4">
              {message}
            </p>
          )}
        </div>
      </div>
    );
  }

  // CALCULATE RESUME SCORE
  const resumeScore = resumeText
    ? calculateResumeScore(
        resumeText,
        analysis?.total_skills || 0
      )
    : null;

  // CALCULATE CAREER RECOMMENDATIONS
  const careerRecommendations = analysis
    ? getCareerRecommendations(analysis.skills_found)
    : [];

  // DASHBOARD
  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <header className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold text-cyan-400">
            NEXUS AI
          </h1>

          <p className="text-gray-400">
            Career Intelligence Dashboard
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 px-5 py-2 rounded-lg"
        >
          Logout
        </button>
      </header>

      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-3">
          Welcome to Your Dashboard
        </h2>

        <p className="text-gray-400 mb-8">
          Upload your resume to discover your skills and career opportunities.
        </p>

        {/* RESUME UPLOAD */}
        <div className="bg-slate-900 p-6 rounded-xl mb-8">
          <h3 className="text-xl font-semibold text-cyan-400 mb-5">
            Upload Resume
          </h3>

          <form onSubmit={handleUpload}>
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full mb-5 text-gray-300"
            />

            <button
              type="submit"
              disabled={loading}
              className="bg-cyan-500 hover:bg-cyan-600 text-black font-bold px-6 py-3 rounded-lg"
            >
              {loading ? "Processing..." : "Upload & Analyse"}
            </button>
          </form>

          {message && (
            <p className="mt-5 text-yellow-400">
              {message}
            </p>
          )}
        </div>

        {/* RESUME STRENGTH SCORE */}
        {resumeScore && (
          <div className="bg-slate-900 p-6 rounded-xl mb-8">
            <h3 className="text-2xl font-bold text-cyan-400 mb-6">
              Resume Strength Score
            </h3>

            <div className="text-center mb-6">
              <p className="text-6xl font-bold text-cyan-400">
                {resumeScore.score}
                <span className="text-2xl text-gray-400">
                  /100
                </span>
              </p>

              <p className="text-gray-400 mt-2">
                Your resume strength score
              </p>
            </div>

            <div className="w-full bg-slate-700 rounded-full h-4 mb-6">
              <div
                className="bg-cyan-400 h-4 rounded-full transition-all duration-700"
                style={{
                  width: `${resumeScore.score}%`
                }}
              ></div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="bg-slate-800 p-4 rounded-lg">
                <p className="text-gray-400 text-sm">
                  Sections Detected
                </p>

                <p className="text-2xl font-bold text-cyan-400">
                  {resumeScore.detectedSections.length}/6
                </p>
              </div>

              <div className="bg-slate-800 p-4 rounded-lg">
                <p className="text-gray-400 text-sm">
                  Resume Word Count
                </p>

                <p className="text-2xl font-bold text-cyan-400">
                  {resumeScore.wordCount}
                </p>
              </div>
            </div>

            <h4 className="text-lg font-semibold mb-3">
              Sections Detected
            </h4>

            <div className="flex flex-wrap gap-2 mb-6">
              {resumeScore.detectedSections.map((section) => (
                <span
                  key={section.name}
                  className="bg-green-900/50 text-green-300 px-3 py-2 rounded-lg text-sm"
                >
                  ✓ {section.name}
                </span>
              ))}

              {resumeScore.detectedSections.length === 0 && (
                <p className="text-gray-400">
                  No standard sections detected.
                </p>
              )}
            </div>

            <h4 className="text-lg font-semibold mb-3">
              Improvement Suggestions
            </h4>

            <div className="space-y-3">
              {resumeScore.suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="bg-slate-800 p-4 rounded-lg border-l-4 border-cyan-400"
                >
                  <p className="text-gray-300">
                    {index + 1}. {suggestion}
                  </p>
                </div>
              ))}
            </div>

            <p className="text-xs text-gray-500 mt-5">
              This is a basic rule-based estimate based on detected sections,
              skills and word count. It is not an industry-standard resume rating.
            </p>
          </div>
        )}

        {/* SKILL ANALYSIS RESULTS */}
        {analysis && (
          <div className="bg-slate-900 p-6 rounded-xl mb-8">
            <h3 className="text-2xl font-bold text-cyan-400 mb-5">
              Resume Analysis Results
            </h3>

            <div className="bg-slate-800 p-5 rounded-lg mb-6">
              <p className="text-gray-400">
                Total Skills Identified
              </p>

              <p className="text-4xl font-bold text-cyan-400 mt-2">
                {analysis.total_skills}
              </p>
            </div>

            <h4 className="text-lg font-semibold mb-4">
              Skills Found
            </h4>

            {Object.entries(analysis.skills_found || {}).length > 0 ? (
              Object.entries(analysis.skills_found).map(
                ([category, skills]) => (
                  <div
                    key={category}
                    className="mb-6"
                  >
                    <h5 className="text-cyan-300 font-semibold mb-3">
                      {category}
                    </h5>

                    <div className="flex flex-wrap gap-3">
                      {skills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-block bg-slate-800 border border-cyan-500/30 text-cyan-300 px-4 py-2 rounded-full text-sm font-semibold"
                        >
                          {formatSkill(skill)}
                        </span>
                      ))}
                    </div>
                  </div>
                )
              )
            ) : (
              <p className="text-gray-400">
                No matching skills were identified.
              </p>
            )}
          </div>
        )}

        {/* CAREER RECOMMENDATIONS */}
        {analysis && (
          <div className="bg-slate-900 p-6 rounded-xl mb-8">
            <h3 className="text-2xl font-bold text-cyan-400 mb-3">
              Career Recommendations
            </h3>

            <p className="text-gray-400 mb-6">
              Explore career paths based on the skills identified in your resume.
            </p>

            <div className="space-y-6">
              {careerRecommendations.map((career, index) => (
                <div
                  key={career.title}
                  className="bg-slate-800 p-5 rounded-xl border border-cyan-500/20"
                >
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
                    <h4 className="text-xl font-bold text-white">
                      {index + 1}. {career.title}
                    </h4>

                    <span className="text-cyan-300 font-bold text-lg">
                      {career.matchPercentage}% Match
                    </span>
                  </div>

                  <div className="w-full bg-slate-700 rounded-full h-3 mb-4">
                    <div
                      className="bg-cyan-400 h-3 rounded-full transition-all duration-700"
                      style={{
                        width: `${career.matchPercentage}%`
                      }}
                    ></div>
                  </div>

                  <p className="text-gray-300 mb-5">
                    {career.description}
                  </p>

                  <div className="mb-5">
                    <h5 className="text-green-400 font-semibold mb-3">
                      Skills You Have
                    </h5>

                    <div className="flex flex-wrap gap-2">
                      {career.matchedSkills.length > 0 ? (
                        career.matchedSkills.map((skill) => (
                          <span
                            key={skill}
                            className="bg-green-900/40 text-green-300 px-3 py-2 rounded-lg text-sm"
                          >
                            ✓ {formatSkill(skill)}
                          </span>
                        ))
                      ) : (
                        <p className="text-gray-400 text-sm">
                          No matching skills identified yet.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mb-5">
                    <h5 className="text-yellow-400 font-semibold mb-3">
                      Skills to Explore
                    </h5>

                    <div className="flex flex-wrap gap-2">
                      {career.missingSkills.slice(0, 5).map((skill) => (
                        <span
                          key={skill}
                          className="bg-yellow-900/30 text-yellow-300 px-3 py-2 rounded-lg text-sm"
                        >
                          + {formatSkill(skill)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="text-cyan-300 font-semibold mb-3">
                      Suggested Learning Roadmap
                    </h5>

                    <ol className="space-y-2">
                      {career.roadmap.map((step, stepIndex) => (
                        <li
                          key={stepIndex}
                          className="text-gray-300 text-sm"
                        >
                          <span className="text-cyan-400 font-semibold mr-2">
                            {stepIndex + 1}.
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs text-gray-500 mt-5">
              Match percentages are keyword-based estimates using the skills
              listed for each career. They are not job-selection probabilities
              or guarantees.
            </p>
          </div>
        )}

        {/* EXTRACTED RESUME TEXT */}
        {resumeText && (
          <div className="bg-slate-900 p-6 rounded-xl">
            <h3 className="text-xl font-semibold text-cyan-400 mb-4">
              Extracted Resume Text
            </h3>

            <pre className="whitespace-pre-wrap text-gray-300 text-sm leading-7">
              {resumeText}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
