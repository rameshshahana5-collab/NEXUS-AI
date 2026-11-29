import { useState } from "react";

const careerSkills = {
  "AI/ML Engineer": [
    "python",
    "machine learning",
    "deep learning",
    "artificial intelligence",
    "tensorflow",
    "pytorch",
    "sql",
    "nlp"
  ],

  "Python Developer": [
    "python",
    "sql",
    "mongodb",
    "git",
    "github",
    "fastapi",
    "flask",
    "django"
  ],

  "Full-Stack Developer": [
    "html",
    "css",
    "javascript",
    "react",
    "node.js",
    "sql",
    "mongodb",
    "git"
  ]
};

function SkillGap({ analysis }) {
  const [career, setCareer] = useState("AI/ML Engineer");

  const userSkills = Object.values(
    analysis?.skills_found || {}
  ).flat().map((skill) => skill.toLowerCase());

  const requiredSkills = careerSkills[career];

  const matchedSkills = requiredSkills.filter(
    (skill) => userSkills.includes(skill)
  );

  const missingSkills = requiredSkills.filter(
    (skill) => !userSkills.includes(skill)
  );

  const matchPercentage = Math.round(
    (matchedSkills.length / requiredSkills.length) * 100
  );

  const formatSkill = (skill) => {
    const names = {
      "python": "Python",
      "machine learning": "Machine Learning",
      "deep learning": "Deep Learning",
      "artificial intelligence": "Artificial Intelligence",
      "tensorflow": "TensorFlow",
      "pytorch": "PyTorch",
      "sql": "SQL",
      "nlp": "NLP",
      "mongodb": "MongoDB",
      "github": "GitHub",
      "fastapi": "FastAPI",
      "html": "HTML",
      "css": "CSS",
      "javascript": "JavaScript",
      "react": "React",
      "node.js": "Node.js",
      "git": "Git"
    };

    return names[skill] || skill;
  };

  return (
    <div className="bg-slate-900 p-6 rounded-xl mb-8">

      <h3 className="text-2xl font-bold text-cyan-400 mb-5">
        Skill Gap Analysis
      </h3>

      <label className="block text-gray-300 mb-3">
        Select Your Target Career
      </label>

      <select
        value={career}
        onChange={(e) => setCareer(e.target.value)}
        className="w-full bg-slate-800 text-white p-3 rounded-lg mb-6"
      >
        {Object.keys(careerSkills).map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <div className="bg-slate-800 p-5 rounded-lg mb-6">

        <p className="text-gray-400">
          Career Skill Match
        </p>

        <p className="text-4xl font-bold text-cyan-400 mt-2">
          {matchPercentage}%
        </p>

        <div className="w-full bg-slate-700 h-3 rounded-full mt-4">
          <div
            className="bg-cyan-400 h-3 rounded-full"
            style={{ width: `${matchPercentage}%` }}
          />
        </div>

      </div>

      <div className="mb-6">

        <h4 className="text-lg font-semibold text-green-400 mb-3">
          Skills You Already Have ({matchedSkills.length})
        </h4>

        <div className="flex flex-wrap gap-2">

          {matchedSkills.length > 0 ? (
            matchedSkills.map((skill) => (
              <span
                key={skill}
                className="bg-green-900/50 text-green-300 px-4 py-2 rounded-full text-sm"
              >
                ✓ {formatSkill(skill)}
              </span>
            ))
          ) : (
            <p className="text-gray-400">
              No matching skills found yet.
            </p>
          )}

        </div>

      </div>

      <div>

        <h4 className="text-lg font-semibold text-yellow-400 mb-3">
          Skills You Need to Learn ({missingSkills.length})
        </h4>

        <div className="flex flex-wrap gap-2">

          {missingSkills.length > 0 ? (
            missingSkills.map((skill) => (
              <span
                key={skill}
                className="bg-yellow-900/40 text-yellow-300 px-4 py-2 rounded-full text-sm"
              >
                + {formatSkill(skill)}
              </span>
            ))
          ) : (
            <p className="text-green-400">
              You have matched all listed skills!
            </p>
          )}

        </div>

      </div>

      <p className="text-xs text-gray-500 mt-6">
        This comparison uses a predefined list of skills for each career.
        It is a basic estimate, not a professional career assessment.
      </p>

    </div>
  );
}

export default SkillGap;