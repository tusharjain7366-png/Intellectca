const SUPABASE_URL = 'https://yeshziuhucvaeupyugdg.supabase.co';
    const SUPABASE_ANON_KEY = 'sb_publishable_z_KvjBBWmGemh0l8_Lkdog_PReCWoJB';
    const {levels,faculty}={
 "levels": [
  {
   "id": "foundation",
   "label": "CA Foundation",
   "papersCount": 4,
   "tagline": "Papers 1–4 • Core Concepts & Rapid Marathons",
   "gradient": "from-amber-600 via-orange-700 to-slate-900",
   "badge": "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
   "subjects": [
    {
     "id": "f-acc",
     "code": "Paper 1",
     "name": "Accounting",
     "desc": "Journal, BRS, Inventories, Depreciation, Partnership & Company Accounts"
    },
    {
     "id": "f-law",
     "code": "Paper 2",
     "name": "Business Laws",
     "desc": "Indian Contract Act, SOGA, Partnership, LLP & Companies Act"
    },
    {
     "id": "f-qa",
     "code": "Paper 3",
     "name": "Quantitative Aptitude",
     "desc": "Business Mathematics, Logical Reasoning & Statistics"
    },
    {
     "id": "f-eco",
     "code": "Paper 4",
     "name": "Business Economics",
     "desc": "Microeconomics, Price Determination, National Income & Monetary Policy"
    }
   ]
  },
  {
   "id": "inter",
   "label": "CA Inter",
   "papersCount": 6,
   "tagline": "Groups I & II • 6 Papers • Exam-Oriented Revisions",
   "gradient": "from-teal-600 via-cyan-800 to-slate-900",
   "badge": "bg-teal-500/15 text-teal-700 dark:text-teal-400 border-teal-500/30",
   "subjects": [
    {
     "id": "i-aa",
     "code": "Paper 1",
     "name": "Advanced Accounting",
     "desc": "Accounting Standards (AS), Branch, Amalgamation & Cash Flow"
    },
    {
     "id": "i-law",
     "code": "Paper 2",
     "name": "Corporate & Other Laws",
     "desc": "Companies Act 2013, LLP Act, General Clauses Act & FEMA"
    },
    {
     "id": "i-tax",
     "code": "Paper 3",
     "name": "Taxation (DT & GST)",
     "desc": "Income Tax Law (50 Marks) & Goods and Services Tax (50 Marks)"
    },
    {
     "id": "i-cost",
     "code": "Paper 4",
     "name": "Cost & Management Accounting",
     "desc": "Material, Labour, Overheads, ABC, Standard & Marginal Costing"
    },
    {
     "id": "i-aud",
     "code": "Paper 5",
     "name": "Auditing & Ethics",
     "desc": "Standards on Auditing (SA), Risk Assessment & Audit Report"
    },
    {
     "id": "i-fmsm",
     "code": "Paper 6",
     "name": "FM & SM",
     "desc": "Financial Management (50 Marks) & Strategic Management (50 Marks)"
    }
   ]
  },
  {
   "id": "final",
   "label": "CA Final",
   "papersCount": 6,
   "tagline": "Groups I & II • 6 Papers • Ind AS, Amendments & IBS",
   "gradient": "from-indigo-700 via-blue-900 to-slate-950",
   "badge": "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30",
   "subjects": [
    {
     "id": "l-fr",
     "code": "Paper 1",
     "name": "Financial Reporting (FR)",
     "desc": "Ind AS 1–116, Business Combinations & Consolidation"
    },
    {
     "id": "l-afm",
     "code": "Paper 2",
     "name": "Advanced Financial Management",
     "desc": "Forex, Derivatives, Portfolio, Mergers & Valuation"
    },
    {
     "id": "l-aud",
     "code": "Paper 3",
     "name": "Advanced Auditing",
     "desc": "SQC 1, SAs, Professional Ethics, Group & Bank Audit"
    },
    {
     "id": "l-dt",
     "code": "Paper 4",
     "name": "Direct Tax & Intl. Tax",
     "desc": "PGBP, Assessments, Transfer Pricing, DTAA & NR Tax"
    },
    {
     "id": "l-idt",
     "code": "Paper 5",
     "name": "Indirect Tax (GST & Customs)",
     "desc": "Supply, ITC, Place of Supply, Customs & FTP"
    },
    {
     "id": "l-ibs",
     "code": "Paper 6",
     "name": "Integrated Business Solutions",
     "desc": "Open-Book Multi-Disciplinary Case Studies"
    }
   ]
  }
 ],
 "faculty": [
  {
   "id": "ng-f",
   "level": "foundation",
   "subjectId": "f-acc",
   "name": "CA Nitin Goel",
   "ytHandle": "CANitinGoel"
  },
  {
   "id": "aa-f",
   "level": "foundation",
   "subjectId": "f-acc",
   "name": "CA Anshul Agrawal",
   "ytHandle": "CAAnshulAgrawal"
  },
  {
   "id": "hm-f",
   "level": "foundation",
   "subjectId": "f-acc",
   "name": "CA Hardik Manchanda",
   "ytHandle": "CAHardikManchanda"
  },
  {
   "id": "pw-fa",
   "level": "foundation",
   "subjectId": "f-acc",
   "name": "CA Wallah by PW",
   "ytHandle": "CAWallahbyPW"
  },
  {
   "id": "ac-f",
   "level": "foundation",
   "subjectId": "f-law",
   "name": "Arjun Chhabra ACT",
   "ytHandle": "ArjunChhabraTutorial"
  },
  {
   "id": "gs-f",
   "level": "foundation",
   "subjectId": "f-law",
   "name": "CA Gurpreet Singh",
   "ytHandle": "CAGurpreetSingh"
  },
  {
   "id": "ig-f",
   "level": "foundation",
   "subjectId": "f-law",
   "name": "CA Indresh Gandhi",
   "ytHandle": "CAIndreshGandhi"
  },
  {
   "id": "sg-f",
   "level": "foundation",
   "subjectId": "f-law",
   "name": "CA Shantam Gupta",
   "ytHandle": "CAShantamGupta"
  },
  {
   "id": "pp-f",
   "level": "foundation",
   "subjectId": "f-qa",
   "name": "CA Pranav Popat",
   "ytHandle": "CAPranavPopat"
  },
  {
   "id": "nk-f",
   "level": "foundation",
   "subjectId": "f-qa",
   "name": "CA Nishant Kumar",
   "ytHandle": "CANishantKumar"
  },
  {
   "id": "ac2-f",
   "level": "foundation",
   "subjectId": "f-qa",
   "name": "Anurag Chauhan",
   "ytHandle": "AnuragChauhan"
  },
  {
   "id": "vc-fq",
   "level": "foundation",
   "subjectId": "f-qa",
   "name": "Vishwas CA",
   "ytHandle": "VishwasCA"
  },
  {
   "id": "lk-f",
   "level": "foundation",
   "subjectId": "f-eco",
   "name": "Love Kaushik",
   "ytHandle": "LoveKaushik"
  },
  {
   "id": "hj-f",
   "level": "foundation",
   "subjectId": "f-eco",
   "name": "CA Harshad Jaju",
   "ytHandle": "CAHarshadJaju"
  },
  {
   "id": "mv-f",
   "level": "foundation",
   "subjectId": "f-eco",
   "name": "CA Mohnish Vora",
   "ytHandle": "CAMohnishVora"
  },
  {
   "id": "hm-fe",
   "level": "foundation",
   "subjectId": "f-eco",
   "name": "CA Hardik Manchanda",
   "ytHandle": "CAHardikManchanda"
  },
  {
   "id": "ak-i",
   "level": "inter",
   "subjectId": "i-aa",
   "name": "CA Aakash Kandoi",
   "ytHandle": "CAFinalwithAkashKandoi"
  },
  {
   "id": "ng-i",
   "level": "inter",
   "subjectId": "i-aa",
   "name": "CA Nitin Goel",
   "ytHandle": "CANitinGoel"
  },
  {
   "id": "ps-i",
   "level": "inter",
   "subjectId": "i-aa",
   "name": "CA Parveen Sharma",
   "ytHandle": "CAParveenSharma"
  },
  {
   "id": "pj-i",
   "level": "inter",
   "subjectId": "i-aa",
   "name": "CA Parveen Jindal",
   "ytHandle": "CAParveenJindal"
  },
  {
   "id": "jc-i",
   "level": "inter",
   "subjectId": "i-aa",
   "name": "CA Jai Chawla",
   "ytHandle": "CAJaiChawla"
  },
  {
   "id": "ss-i",
   "level": "inter",
   "subjectId": "i-law",
   "name": "CA Shubham Singhal",
   "ytHandle": "CAShubhamSinghal"
  },
  {
   "id": "ig-i",
   "level": "inter",
   "subjectId": "i-law",
   "name": "CA Indresh Gandhi",
   "ytHandle": "CAIndreshGandhi"
  },
  {
   "id": "gs-i",
   "level": "inter",
   "subjectId": "i-law",
   "name": "CA Gurpreet Singh",
   "ytHandle": "CAGurpreetSingh"
  },
  {
   "id": "sg-i",
   "level": "inter",
   "subjectId": "i-law",
   "name": "CA Shantam Gupta",
   "ytHandle": "CAShantamGupta"
  },
  {
   "id": "ab-i",
   "level": "inter",
   "subjectId": "i-law",
   "name": "CA Amit Popli",
   "ytHandle": "CAAmitPopli"
  },
  {
   "id": "bb-i",
   "level": "inter",
   "subjectId": "i-tax",
   "name": "CA Bhanwar Borana",
   "ytHandle": "BhanwarBorana"
  },
  {
   "id": "vb-i",
   "level": "inter",
   "subjectId": "i-tax",
   "name": "CA Vishal Bhattad",
   "ytHandle": "VishalBhattad"
  },
  {
   "id": "at-i",
   "level": "inter",
   "subjectId": "i-tax",
   "name": "CA Arvind Tuli",
   "ytHandle": "CAArvindTuli"
  },
  {
   "id": "js-i",
   "level": "inter",
   "subjectId": "i-tax",
   "name": "CA Jasmeet Singh",
   "ytHandle": "CAJasmeetSingh"
  },
  {
   "id": "vc-it",
   "level": "inter",
   "subjectId": "i-tax",
   "name": "CA Vijay Sarda",
   "ytHandle": "CAVijaySarda"
  },
  {
   "id": "vr-i",
   "level": "inter",
   "subjectId": "i-cost",
   "name": "CA Vinod Reddy",
   "ytHandle": "CAVinodReddy"
  },
  {
   "id": "sk2-i",
   "level": "inter",
   "subjectId": "i-cost",
   "name": "CA Sunil Keswani",
   "ytHandle": "CASunilKeswani"
  },
  {
   "id": "pp-i",
   "level": "inter",
   "subjectId": "i-cost",
   "name": "CA Pranav Popat",
   "ytHandle": "CAPranavPopat"
  },
  {
   "id": "rg-ic",
   "level": "inter",
   "subjectId": "i-cost",
   "name": "CA Rahul Garg",
   "ytHandle": "CARahulGarg"
  },
  {
   "id": "sk-i",
   "level": "inter",
   "subjectId": "i-aud",
   "name": "CA Shubham Keswani",
   "ytHandle": "ShubhamKeswani"
  },
  {
   "id": "na-i",
   "level": "inter",
   "subjectId": "i-aud",
   "name": "CA Neeraj Arora",
   "ytHandle": "NeerajArora"
  },
  {
   "id": "rj-i",
   "level": "inter",
   "subjectId": "i-aud",
   "name": "CA Rishabh Jain",
   "ytHandle": "CARishabhJain"
  },
  {
   "id": "kg-i",
   "level": "inter",
   "subjectId": "i-aud",
   "name": "CA Kapil Goyal",
   "ytHandle": "CAKapilGoyal"
  },
  {
   "id": "rg-i",
   "level": "inter",
   "subjectId": "i-fmsm",
   "name": "CA Rahul Garg",
   "ytHandle": "CARahulGarg"
  },
  {
   "id": "kk-i",
   "level": "inter",
   "subjectId": "i-fmsm",
   "name": "CA Kishan Kumar",
   "ytHandle": "CAKishanKumar"
  },
  {
   "id": "mv-i",
   "level": "inter",
   "subjectId": "i-fmsm",
   "name": "CA Mohnish Vora",
   "ytHandle": "CAMohnishVora"
  },
  {
   "id": "sk2-if",
   "level": "inter",
   "subjectId": "i-fmsm",
   "name": "CA Sunil Keswani",
   "ytHandle": "CASunilKeswani"
  },
  {
   "id": "ak-l",
   "level": "final",
   "subjectId": "l-fr",
   "name": "CA Aakash Kandoi",
   "ytHandle": "CAFinalwithAkashKandoi"
  },
  {
   "id": "aa-l",
   "level": "final",
   "subjectId": "l-fr",
   "name": "CA Ajay Agarwal",
   "ytHandle": "CAAjayAgarwal"
  },
  {
   "id": "pj-lf",
   "level": "final",
   "subjectId": "l-fr",
   "name": "CA Pratik Jagati",
   "ytHandle": "CAPratikJagati"
  },
  {
   "id": "ps-l",
   "level": "final",
   "subjectId": "l-fr",
   "name": "CA Parveen Sharma",
   "ytHandle": "CAParveenSharma"
  },
  {
   "id": "sj-l",
   "level": "final",
   "subjectId": "l-fr",
   "name": "CA Sarthak Jain",
   "ytHandle": "CASarthakJain"
  },
  {
   "id": "jc-l",
   "level": "final",
   "subjectId": "l-fr",
   "name": "CA Jai Chawla",
   "ytHandle": "CAJaiChawla"
  },
  {
   "id": "ch-l",
   "level": "final",
   "subjectId": "l-fr",
   "name": "CA Chinmaya Hegde",
   "ytHandle": "CAChinmayaHegde"
  },
  {
   "id": "aa-la",
   "level": "final",
   "subjectId": "l-afm",
   "name": "CA Ajay Agarwal",
   "ytHandle": "CAAjayAgarwal"
  },
  {
   "id": "pj-l",
   "level": "final",
   "subjectId": "l-afm",
   "name": "CA Pratik Jagati",
   "ytHandle": "CAPratikJagati"
  },
  {
   "id": "pm-l",
   "level": "final",
   "subjectId": "l-afm",
   "name": "CA Pradnya Mundada",
   "ytHandle": "CAPradnyaMundada"
  },
  {
   "id": "pk-la",
   "level": "final",
   "subjectId": "l-afm",
   "name": "CA Pavan Karmele",
   "ytHandle": "CAPavanKarmele"
  },
  {
   "id": "rc-la",
   "level": "final",
   "subjectId": "l-afm",
   "name": "CA Rohit Chipper",
   "ytHandle": "CARohitChipper"
  },
  {
   "id": "sk-l",
   "level": "final",
   "subjectId": "l-aud",
   "name": "CA Shubham Keswani",
   "ytHandle": "ShubhamKeswani"
  },
  {
   "id": "pg-l",
   "level": "final",
   "subjectId": "l-aud",
   "name": "CA Pankaj Garg",
   "ytHandle": "CAPankajGarg"
  },
  {
   "id": "al-l",
   "level": "final",
   "subjectId": "l-aud",
   "name": "CA Aarti Lahoti",
   "ytHandle": "CAAartiLahoti"
  },
  {
   "id": "pk-l",
   "level": "final",
   "subjectId": "l-aud",
   "name": "CA Pragnesh Kanabar",
   "ytHandle": "CAPragneshKanabar"
  },
  {
   "id": "hs-l",
   "level": "final",
   "subjectId": "l-aud",
   "name": "CA Hemant Somani",
   "ytHandle": "CAHemantSomani"
  },
  {
   "id": "ab-l",
   "level": "final",
   "subjectId": "l-aud",
   "name": "CA Abhishek Bansal",
   "ytHandle": "CAAbhishekBansal"
  },
  {
   "id": "jd-l",
   "level": "final",
   "subjectId": "l-aud",
   "name": "CA Jyoti Deshwal",
   "ytHandle": "CAJyotiDeshwal"
  },
  {
   "id": "bb-l",
   "level": "final",
   "subjectId": "l-dt",
   "name": "CA Bhanwar Borana",
   "ytHandle": "BhanwarBorana"
  },
  {
   "id": "aa-ld",
   "level": "final",
   "subjectId": "l-dt",
   "name": "CA Aarish Khan",
   "ytHandle": "CAAarishKhan"
  },
  {
   "id": "at-l",
   "level": "final",
   "subjectId": "l-dt",
   "name": "CA Atul Agarwal",
   "ytHandle": "CAAtulAgarwal"
  },
  {
   "id": "sj-ld",
   "level": "final",
   "subjectId": "l-dt",
   "name": "CA Siddharth Agarwal",
   "ytHandle": "CASiddharthAgarwal"
  },
  {
   "id": "vg-l",
   "level": "final",
   "subjectId": "l-dt",
   "name": "CA Vinod Gupta",
   "ytHandle": "CAVinodGupta"
  },
  {
   "id": "vb-l",
   "level": "final",
   "subjectId": "l-idt",
   "name": "CA Vishal Bhattad",
   "ytHandle": "VishalBhattad"
  },
  {
   "id": "ks-l",
   "level": "final",
   "subjectId": "l-idt",
   "name": "CA Karan Sheth",
   "ytHandle": "CAKaranSheth"
  },
  {
   "id": "ak-li",
   "level": "final",
   "subjectId": "l-idt",
   "name": "CA Akshansh Garg",
   "ytHandle": "CAAkshanshGarg"
  },
  {
   "id": "rj-li",
   "level": "final",
   "subjectId": "l-idt",
   "name": "CA Riddhi Baghmar",
   "ytHandle": "CARiddhiBaghmar"
  },
  {
   "id": "yg-l",
   "level": "final",
   "subjectId": "l-idt",
   "name": "CA Yashvant Mangal",
   "ytHandle": "CAYashvantMangal"
  },
  {
   "id": "rc-l",
   "level": "final",
   "subjectId": "l-ibs",
   "name": "CA Rohit Chipper",
   "ytHandle": "CARohitChipper"
  },
  {
   "id": "sj-li",
   "level": "final",
   "subjectId": "l-ibs",
   "name": "CA Sarthak Jain",
   "ytHandle": "CASarthakJain"
  },
  {
   "id": "at-li",
   "level": "final",
   "subjectId": "l-ibs",
   "name": "CA Amit Tated",
   "ytHandle": "CAAmitTated"
  },
  {
   "id": "ss-li",
   "level": "final",
   "subjectId": "l-ibs",
   "name": "CA Shubham Singhal",
   "ytHandle": "CAShubhamSinghal"
  }
 ]
}