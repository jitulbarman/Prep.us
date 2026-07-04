export interface SyllabusSection {
  name: string;
  description: string;
  points: string[];
}

export interface SyllabusExam {
  examId: string;
  examName: string;
  prelims: SyllabusSection[];
  mains: SyllabusSection[];
}

export const SBI_JA_SYLLABUS: SyllabusExam = {
  examId: 'sbi-ja',
  examName: 'SBI Junior Associate (JA)',
  prelims: [
    {
      name: 'Reasoning',
      description: 'Reasoning is about thinking and problem-solving. It checks how much candidates know and how well they can solve different kinds of problems using their intelligence.',
      points: [
        'Blood Relation',
        'Direction and Distance',
        'Alphanumeric Series',
        'Syllogism',
        'Coding-Decoding',
        'Circular/Triangular/Square/Rectangular Seating arrangement',
        'Order & Ranking',
        'Inequality',
        'Box-based Puzzle',
        'Floor-based Puzzle',
        'Linear row/Double row arrangement',
        'Day/Month/Year/Age-based Puzzle',
        'Comparison/Categorized/Uncertain Puzzle',
        'Miscellaneous'
      ]
    },
    {
      name: 'Quantitative Aptitude',
      description: 'The Syllabus for Quantitative Aptitude includes 35 questions for a total of 35 marks. The candidates will be given 20 minutes to do this part.',
      points: [
        'Simplification',
        'Approximation',
        'Missing Series',
        'Quadratic Equation',
        'Data Interpretation (Bar, Line, Pie, Tabular)',
        'Data Sufficiency',
        'Wrong Series',
        'Time & Work, Pipes & Cisterns',
        'Problems with Ages',
        'Average, Ratio, Percentage, Profit & Loss',
        'Simple Interest & Compound Interest',
        'Speed, Distance & Time',
        'Permutation & Combination',
        'Boat & Stream',
        'Mensuration',
        'Probability',
        'Partnership',
        'Mixture & Allegation'
      ]
    },
    {
      name: 'English Language',
      description: "It's important to understand that English section can be the one where you can score the most points because you don't need to do any calculations or find solutions for the questions here.",
      points: [
        'Reading Comprehension',
        'Phrase Replacement',
        'Fill in the Blanks',
        'Odd Sentence Out',
        'Para Jumbles',
        'Cloze Test',
        'Inference and Sentence Completion',
        'Sentence Connectors',
        'Paragraph Conclusion',
        'Phrasal Verb Questions',
        'Misspelled Words',
        'Error Detection',
        'Sentence-Level Errors',
        'Word Rearrangement',
        'Sentence Improvement',
        'Error Correction',
        'Word Swap',
        'Idioms and Phrases',
        'Column-based Sentence Completion'
      ]
    }
  ],
  mains: [
    {
      name: 'English',
      description: 'The syllabus for English in the main examination includes these topics: Reading Comprehension, the Cloze Test, Sentence Completion, and other such topics.',
      points: [
        'Reading Comprehension',
        'New Pattern Cloze Test',
        'Phrase Replacement',
        'Odd Sentence Out & Para Jumbles',
        'Sentence Completion',
        'Paragraph Conclusion',
        'Phrasal Verb Questions',
        'Connectors',
        'Column-based Sentence Completion',
        'Word Rearrangement',
        'Paragraph Completion',
        'New Pattern Para Jumbles',
        'Multiple Error Corrections'
      ]
    },
    {
      name: 'Quantitative Aptitude',
      description: 'Prepare for the SBI Clerk Mains exam by focusing on the following topics in the Quantitative Aptitude section:',
      points: [
        'Simplification and Approximation',
        'Basic Calculations',
        'Inequalities (Quadratic Equations, Quantity 1 & Quantity 2)',
        'Time and Work',
        'Speed, Time, and Distance',
        'Simple Interest and Compound Interest',
        'Data Interpretation: (Bar Graph, Line Chart, Tabular, Caselet, Radar/Web, Pie Chart)',
        'Number Series',
        'Arithmetic Problems',
        'Volumes and Surface Areas',
        'Problems on L.C.M and H.C.F',
        'Quadratic Equations',
        'Probability',
        'Profit and Loss'
      ]
    },
    {
      name: 'General Awareness',
      description: 'Enhance your knowledge for the SBI Clerk Mains in the General/Financial Awareness section with the following topics:',
      points: [
        'National Current Affairs',
        'International Current Affairs',
        'State Current Affairs',
        'Sports News',
        'Central Government Schemes',
        'Agreements/MoUs',
        'Books & Authors',
        'Summits & Conferences',
        'Defense News',
        'Science & Technology News',
        'Banking & Insurance News',
        'Static General Knowledge',
        'Ranks, Reports, and Indexes',
        'Business & Economy News',
        'Important Days (Direct, Theme, Related Facts/News)',
        'Obituaries',
        'Key Appointments (National, International, Brand Ambassadors)',
        'Important Awards & Honours',
        'Union Budget',
        'Current Static Information',
        'Apps & Portals',
        'Static Banking Knowledge',
        'Committees & Councils',
        'RBI-Related News',
        'International Loans',
        'Abbreviations'
      ]
    },
    {
      name: 'Reasoning Ability',
      description: 'Master the Reasoning Ability section for the SBI Clerk Mains exam by covering the following topics:',
      points: [
        'Puzzles',
        'Seating Arrangements',
        'Direction Sense',
        'Blood Relation',
        'Syllogism',
        'Order and Ranking',
        'Coding-Decoding',
        'Machine Input-Output',
        'Inequalities',
        'Alpha-Numeric-Symbol Series',
        'Data Sufficiency',
        'Logical Reasoning, Statement, and Assumption',
        'Passage Inference',
        'Conclusion, Argument',
        'Resultant Series'
      ]
    },
    {
      name: 'Computer Awareness',
      description: 'Prepare for the Computer Awareness section in the SBI Clerk Mains exam by focusing on the following topics:',
      points: [
        'Fundamentals of Computer',
        'Future of Computers',
        'Security Tools',
        'Networking Software & Hardware',
        'History of Computers',
        'Basic Knowledge of the Internet',
        'Computer Languages',
        'Computer Shortcut Keys',
        'Database',
        'Input and Output Devices',
        'MS Office'
      ]
    }
  ]
};
