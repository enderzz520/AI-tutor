"""Makes data/map.js, the Australian knowledge map (maths and English, Foundation to Year 3, and maths of Year 4).

    python3 tools/make-map.py            # download the pinned source, check, write data/map.js
    python3 tools/make-map.py --report   # also print the review lists (Markdown)
    python3 tools/make-map.py --source <folder with the three source files>

Source: https://github.com/withmarbleapp/os-taxonomy at the commit below. Standard library only.
Do not edit data/map.js by hand: change the tables here, or the Chinese text in data/map-zh.json.
"""
import argparse, hashlib, json, re, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COMMIT = 'd0e68328407b5c60a45f1e40bc0ef3a4e601284e'
URL = f'https://raw.githubusercontent.com/withmarbleapp/os-taxonomy/{COMMIT}/data/'
SHA256 = {
    'topics.json': 'f81676d305ecdaaff44e958747dc454c225debd431ecfd6a56c88ba0e12cf63e',
    'dependencies.json': 'feadbe9b81af289b4928b4c9bcc0981ef33d0f01d85d4155bd6d86bf0bfd8771',
    'curriculum-standards.json': 'ddbabe92f6e476231a24161907900b5a52a1f4ced57adabe2d98f753264b772b',
}
SUBJECTS = {'Mathematics': 'maths', 'English': 'english'}
YEARS = {'F': 0, '1': 1, '2': 2, '3': 3}
YEAR_NAMES = ['Foundation', 'Year 1', 'Year 2', 'Year 3', 'Year 4']
# Year 4 is maths only, chosen by its codes (AC9M4…). It is put on top of the rest: nothing of Foundation to Year 3 moves.
NEXT = 4
# Year 4 in the curriculum, but practised since before there was a Year 4 here, in an order of their own (OFF_MAP in topics.js)
LEFT_OUT = {'mt_hR2Y7NhMSY', 'mt_hRZyKvz1KN', 'mt_IL86kadLSS'}  # Lines of symmetry, 2-D shapes (age 8+), Finding start or finish times
CODE = re.compile(r'acara-v9:(AC9[EM](F|\d)\w+)')

# ---------- Our changes to the links ----------
# (what, topic, prerequisite, why we changed it, English reason for a new link)
# drop: remove it. soft: no longer required. hard: now required. add: new hard link.
CHANGES = [
    ('drop', 'mt_m1W6nTQJ2b', 'mt_s2mfRBoTal', '方向反了：先会算 20 以内，才背得下来（见下面新加的一条）。'),  # Number bonds -> Addition and subtraction within 20
    ('add', 'mt_s2mfRBoTal', 'mt_m1W6nTQJ2b', '补上正确的方向：先明白 20 以内怎么算，再把它记熟。', 'Recalling facts within 20 follows from being able to work them out'),  # Addition and subtraction within 20 -> Number bonds
    ('add', 'mt_zQfWqImxva', 'mt_U0waNfD8PB', '原来的前置在 Computing 里，没有收进来；指令里要比大小。', 'Following a decision such as "greater than 50?" requires comparing numbers'),  # Comparing and ordering numbers -> Following number algorithms
    ('drop', 'mt_a1FdAsRKOF', 'mt_Kr3IyA6m-O', '数轴上的分数是 Year 4 才学的，不该挡住 Year 3 的同分母加减。'),  # Fractions on a number line -> Simple Fraction Sums
    ('add', 'mt_a1FdAsRKOF', 'mt_ndGqFPWyen', '换成真正需要的前置：知道 3/5 是 3 个 1/5。', 'Adding fifths to fifths requires seeing 3/5 as three parts of size 1/5'),  # Fractions of a whole -> Simple Fraction Sums
    ('hard', 'mt_fEuoBYw6bU', 'mt_yGv8doDAmp', '分类真正要用的是数边、数角，原来只标成“最好先会”。'),  # 3-D shapes (age 5+) -> Sorting 2-D and 3-D shapes
    ('drop', 'mt_fEuoBYw6bU', 'mt_sBcRdUfAzV', 'Year 1 的分类只要会数边和角，不用先学 Year 2 的对称。'),  # 2-D shapes (age 6+) -> Sorting 2-D and 3-D shapes
    ('add', 'mt_u23IGDxOpk', 'mt_TdV9YGJEoY', '换成 Year 1 的四分之一圈和直角，够用来认垂直。', 'Perpendicular lines meet at a right angle, already met as a quarter turn'),  # Position, direction, and movement -> Parallel and perpendicular lines
    ('drop', 'mt_u23IGDxOpk', 'mt_MFfYcnv6Tv', 'Year 1 已学过直角就是转四分之一圈，不用等 Year 3 的角。'),  # Right Angles & Turns -> Parallel and perpendicular lines
    ('hard', 'mt_4emC463IyW', 'mt_EXlmTURK_o', '跨过整点要按 60 分钟换算，不知道就算不对。'),  # Time Units and Calendar Facts -> Calculating elapsed duration
    ('add', 'mt_pbuhUQJjtt', 'mt_aPBzD28_mT', '原来的前置在 Life Skills 里，没有收进来；270 cents 要先懂三位数。', 'Writing $2.70 as 270 cents requires three-digit place value'),  # The three digits of a three-digit number -> Money notation and units
    ('soft', 'mt_LpSuPgL31x', 'mt_zuKAX6lcYR', '平均分是一份一份地分，不必先学会减法。'),  # Subtraction as taking away or separating -> Division as equal sharing
    ('add', 'mt_LpSuPgL31x', 'mt_yqAL6O5i_v', '平均分真正需要的是数得清。', 'Sharing equally requires counting the objects and each share'),  # Counting objects to 20 -> Division as equal sharing
    ('add', 'mt_Zdv-b-iW5K', 'mt_LpSuPgL31x', '换成真正需要的前置：明白平均分。', 'Sharing and grouping problems require understanding equal sharing'),  # Division as equal sharing -> Multiplication and Division Word Problems
    ('add', 'mt_Zdv-b-iW5K', 'mt_PZ909yPrEC', '换成真正需要的前置：明白几组一样多。', 'Equal-groups problems require understanding equal groups'),  # Multiplication as repeated addition -> Multiplication and Division Word Problems
    ('soft', 'mt_Zdv-b-iW5K', 'mt_HhuSDxwDNM', '没背熟口诀，也能用摆一摆、跳着数来解。'),  # Times tables -> Multiplication and Division Word Problems
    ('drop', 'mt_Zdv-b-iW5K', 'mt_iNdrM2-oJf', 'Year 1、2 用实物和图解这种题，不必先学 Year 3 的正式说法。'),  # What Division Means -> Multiplication and Division Word Problems
    ('drop', 'mt_Zdv-b-iW5K', 'mt_gtTl3R5buH', 'Year 1、2 用实物和图解这种题，不必先学 Year 3 的正式说法。'),  # What Multiplication Means -> Multiplication and Division Word Problems
    ('drop', 'mt_AR-K72OIIO', 'mt_18fK9sQdIz', '三位数乘一位数是 Year 4 的内容；已有两位数乘一位数作前置。'),  # Written Multiplication -> Multiply & Add Problems
    ('drop', 'mt_w6MxaaoMXZ', 'mt_K5jM7vlVhA', '背到 12×12 是 Year 4 的要求，找规律不用等到那时。'),  # All times tables to 12×12 -> Patterns in Times Tables
    ('add', 'mt_w6MxaaoMXZ', 'mt_wQ89AEXhz3', '换成 Year 3 的 3、4、8 口诀。', 'Spotting patterns in tables requires knowing a range of table facts'),  # Times tables (age 7+) -> Patterns in Times Tables
    ('soft', 'mt_j89i4u2fKr', 'mt_PvU3eoikev', '听出开头的音相同，比拆开每个音更早会。'),  # Onsets & Rimes -> Spotting and making alliteration
    ('hard', 'mt_V-ldQp56bF', 'mt_ZhvwM6LMBL', '原作者为别的语言放宽过；这里只学英文，读得准是必须的。'),  # Reading Decodable Texts Fluently -> Reading with Expression and Accuracy
    ('add', 'mt_C7abt7pRr6', 'mt__KHQttMde3', '换成会拼读：先读得出 cap，才看得出 cape 变了。', 'Seeing how a final e changes a word requires being able to read the word without it'),  # Blending Sounds to Read Words -> Split Digraphs and Magic E
    ('soft', 'mt_C7abt7pRr6', 'mt_BtMbZibZUj', 'magic e 和 ai、ee 可以同时学，不必先学完另一组。'),  # Vowel Digraphs -> Split Digraphs and Magic E
    ('hard', 'mt_fMd7v87IiI', 'mt_BtMbZibZUj', '原来没有任何必须先会的，会一开始就打开。'),  # Vowel Digraphs -> Diphthongs and complex vowels
    ('hard', 'mt_roAgL1rQRF', 'mt_BtMbZibZUj', '原来没有任何必须先会的；先会两个字母一个音，再学三个。'),  # Vowel Digraphs -> Trigraphs
    ('add', 'mt_oVwNnjYPUY', 'mt_ZhUuT__i2H', '换成标题、目录这些知识文章的特点。', 'Describing how an information text is organised builds on knowing its features'),  # Non-Fiction Text Features -> Structure of information texts
    ('drop', 'mt_oVwNnjYPUY', 'mt_ujwtRoYJ34', '认识章节和诗节，跟看懂知识文章的结构没有关系。'),  # Structural terminology -> Structure of information texts
    ('soft', 'mt_dALEWRHXnZ', 'mt_u1-UfD0rTH', '会有礼貌地请求，不需要先学四种句子的名称。'),  # Four Types of Sentences -> Asking, offering and requesting
    ('hard', 'mt_dALEWRHXnZ', 'mt_f8n4txtLej', '请求和提议，是从会提问来的。'),  # Asking Questions -> Asking, offering and requesting
    ('soft', 'mt_BhYJZUsErp', 'mt_EqXlZfB4jp', '会拼 cat，不需要先知道 phoneme 这个词。'),  # Phonics Vocabulary -> Segmenting words into sounds
    ('soft', 'mt_p_jxNLdus4', 'mt_EqXlZfB4jp', '会选拼法就行，不必先会 grapheme 这类术语。'),  # Phonics Vocabulary -> Alternative Spellings for Sounds
    ('soft', 'mt_QdMMLRYWhn', 'mt_EqXlZfB4jp', '会加词尾就行，不必先会 suffix 这类术语。'),  # Phonics Vocabulary -> Basic Suffixes (No Root Change)
    ('soft', 'mt_FYK8m6eHQm', 'mt_EqXlZfB4jp', '会改词尾就行，不必先会 suffix 这类术语。'),  # Phonics Vocabulary -> Suffixes
    ('soft', 'mt_zBUcAPDRPM', 'mt_EqXlZfB4jp', '会用 un- 就行，不必先会 prefix 这类术语。'),  # Phonics Vocabulary -> The Prefix un-
    ('soft', 'mt_91f1XFvGZq', 'mt_o8ciHks8t2', '说出和写出看法，不需要先懂 draft、revise 这些词。原作者对同类关系也已这样改。'),  # Writing Process Vocabulary -> Writing opinions
    ('add', 'mt_NTAc_EMeHZ', 'mt_nDAcXoPa0c', '原来没有必须先会的；改编故事前要会写完整的小故事。', 'Writing a new version of a story requires being able to write a simple one'),  # Simple Stories with Beginning and Ending -> Borrowing from books you've read
    ('soft', 'mt_I65kFjWwnF', 'mt_o8ciHks8t2', '会检查和改就行，不必先懂 edit、revise 这些词。'),  # Writing Process Vocabulary -> Revising and editing
    ('soft', 'mt_pis4novXWQ', 'mt_nYU6x2E2T8', '发表作品和打字，不是独立改文章的必要条件。'),  # Sharing and Publishing Your Writing -> Independent Revising and Editing
    ('add', 'mt_AvJMWQbDsr', 'mt__MDiDU9Vck', '原来没有必须先会的；先有几个事实，才谈得上分段。', 'Grouping information into paragraphs requires having written some facts'),  # Writing to inform -> Organising Writing into Paragraphs
    ('soft', 'mt_9P9o6d0Qm3', 'mt_o8ciHks8t2', '会列想法就行，不必先懂 plan、draft 这些词。'),  # Writing Process Vocabulary -> Planning Ideas Before Writing
    # Year 4
    ('drop', 'mt_JwP9QFv6gQ', 'mt_QqG6IdmTSE', '往左一位大 10 倍只有 AC9M4 的编号，按 Year 4 开；不该挡住 Year 3 的一百万以内的数。'),  # Each place is ten times bigger -> Numbers to one million
    ('add', 'mt_TqDq6jyOmL', 'mt_YzM5goBctT', '先懂十分之一，才能把 3/10 写成 0.3。', 'Writing 3/10 as 0.3 requires knowing tenths'),  # Tenths -> Decimal equivalents
    ('drop', 'mt_o_p-3tCxiM', 'mt_w1_advfract', '会互相换就行，不必先学那些术语。'),  # Advanced Fraction Terminology -> Mixed numbers
    ('drop', 'mt_NM5I3yN-Q6', 'mt_hR2Y7NhMSY', '补画对称图形的另一半，不是看转动的必要条件。'),  # Lines of symmetry -> Rotational symmetry
    ('drop', 'mt_LBT-9jz7kR', 'mt_qUGMyMYn9m', '用“度”来量是 Year 5 的内容，和直角比就够了。'),  # Degrees and turns -> Straight, reflex and revolution angles
    ('add', 'mt_y1n0Zwhoca', 'mt_GRWwTDZ3wD', '原来没有必须先会的；格子一行一行数，用的就是排成行列的想法。', 'Counting unit squares in rows builds on arrays'),  # Arrays -> Area (age 8+)
    ('add', 'mt_y1n0Zwhoca', 'mt_gtTl3R5buH', '每行一样多，要会用几组几个来算。', 'Finding how many squares are in equal rows uses the meaning of multiplication'),  # What Multiplication Means -> Area (age 8+)
    ('hard', 'mt_wE7-Gs9ENL', 'mt_6oxQPNLHNv', '一圈有多长，就是把几个长度加起来，要先会用长度计算。'),  # Calculating with measurements -> Measuring Perimeters
    ('add', 'mt_4m8BimI4G5', 'mt_4emC463IyW', '要算从上午到下午过了多久，先会算同一段时间里过了多久。', 'Working out time across noon builds on elapsed time within the morning or afternoon'),  # Calculating elapsed duration -> a.m. and p.m. times
    ('drop', 'mt_mFJ-2ZF6Tk', 'mt_6_O6THdEDK', '换成星图上已有的找零。'),  # Giving Change -> Estimating, comparing and calculating measures
    ('add', 'mt_mFJ-2ZF6Tk', 'mt_AF2BeFQwfX', '换成星图上已有的找零。', 'Calculating with money requires adding prices and giving change'),  # Adding money and giving change -> the same
    ('drop', 'mt_eiB3-6pu6a', 'mt_GzcJEVkNRn', '用乘法算面积在澳洲课纲里是 Year 6；数方格就够开始。'),  # Area of rectangles by multiplication -> Area and perimeter of rectangles
    ('add', 'mt_eiB3-6pu6a', 'mt_y1n0Zwhoca', '换成数方格求面积。', 'Comparing areas requires knowing that area is a number of unit squares'),  # Area (age 8+) -> Area and perimeter of rectangles
    ('drop', 'mt_MCu_SNg_OW', 'mt_GDG9_SZmsO', '这个说法在澳洲课纲里是 Year 5；会口诀就能开始。'),  # Division as Unknown Factor -> Short division with remainders
    ('add', 'mt_MCu_SNg_OW', 'mt_iNdrM2-oJf', '先明白除法是平均分，才谈得上剩下几个。', 'A remainder only makes sense once division as equal groups is understood'),  # What Division Means -> Short division with remainders
    ('drop', 'mt_p-nbe0w_lf', 'mt_q9EaJc2FP8', '两位数乘两位数是 Year 5 的内容。'),  # Long multiplication -> Multi-step word problems
    ('drop', 'mt_oxfxzbat3k', 'mt_0u4KLbvBa1', '换成星图上已有的点。'),  # Odd and even numbers -> Odd and even number rules
    ('add', 'mt_oxfxzbat3k', 'mt_nvdpxAJTBG', '两个两个数，才看得出单数和双数。', 'Seeing odd and even relies on counting in 2s'),  # Counting in 2s -> Odd and even number rules
    ('drop', 'mt_sHJqh6UUya', 'mt_Zt30Gxi-qp', '算概率是以后的内容；先记下试出来的次数。'),  # Calculating Simple Probability -> Experimental probability
    ('drop', 'mt_sHJqh6UUya', 'mt_t0g2SlP404', '0 到 1 的概率是 Year 6 的内容。'),  # The 0-to-1 Probability Scale -> Experimental probability
]

# ---------- Australian wording ----------
# Shorter, clearer names. The rest keep theirs, in sentence case.
NAMES = {
    'mt_yJmvUCCym7': 'Word problems within 10',  # Addition and subtraction word problems
    'mt_OvyoRo47K-': 'Addition as putting together',  # Addition as combining or putting together two
    'mt_e8CZ7E5qW7': 'Number bonds to 10',  # Number bonds to 9
    'mt_7XcCG43ZZW': 'Splitting numbers up to 10',  # Numbers up to 10 into pairs
    'mt_PgsHGYJMH-': 'Showing addition and subtraction',  # Representing Addition and Subtraction
    'mt_zuKAX6lcYR': 'Subtraction as taking away',  # Subtraction as taking away or separating
    'mt_PpWSHA-0kv': 'Counting on and counting back',  # Addition and subtraction strategies
    'mt_VAWV_l7J0D': 'Word problems within 20',  # Early Word Problems
    'mt_ezc2m_0dzN': 'Subtraction as a missing number',  # Finding a missing number in addition
    'mt_glPPG-kTQY': 'Adding and subtracting ones and tens',  # Adding and subtracting within 100: ones and tens
    'mt_ehGS_uVSJv': 'Addition undoes subtraction',  # Inverse: addition undoes subtraction
    'mt_s2mfRBoTal': 'Number bonds to 20',  # Number bonds
    'mt_SrrsLiJkr3': 'Written addition and subtraction',  # Adding and subtracting (age 7+)
    'mt_oDU_8zMZjp': 'Mental maths with 3-digit numbers',  # Mental addition and subtraction of 3-digit numbers with ones, tens, and hundreds
    'mt_XuHmIn2xje': 'Missing number problems',  # Missing number problems (age 7+)
    'mt_anAe11HAEH': 'Two-step problems, four operations',  # Two-Step Equations
    'mt_3JgrHY221M': 'Finding the unknown number',  # Unknown in Addition & Subtraction
    'mt_dmNvjroCPT': 'The last number tells how many',  # How Many in Total?
    'mt__YRJ23GuIK': 'Comparing numerals to 10',  # Two written numerals between 1 and 10
    'mt_nvdpxAJTBG': 'Counting in 2s, 5s and 10s',  # Counting in 2s
    'mt_aHAM29nidj': 'Counting in 3s',  # Counting forwards and backwards
    'mt_OkSJfrmFb_': 'Counting in 10s from any number',  # Counting forwards and backwards (age 6+)
    'mt_vKcxX6iNOA': 'Reading and writing fractions',  # Basic Fraction Notation
    'mt_Xp-rj46S2w': 'Splitting shapes into equal shares',  # Partitioning shapes into equal shares
    'mt_hyvHv2BCwb': 'More shares, smaller shares',  # Decomposing a shape into more equal shares
    'mt_g3W0mdADVu': 'Halves and quarters',  # Finding halves and quarters (age 5+)
    'mt_AYzE1EAvI0': 'Whole numbers as fractions',  # Fractions of a whole (age 8+)
    'mt_yGv8doDAmp': 'Describing shapes',  # 3-D shapes (age 5+)
    'mt_qeZYF6HZ4o': 'Position words',  # Positional Language
    'mt_sBcRdUfAzV': 'Sides and symmetry of 2-D shapes',  # 2-D shapes (age 6+)
    'mt_zuOGOGFAKb': 'Drawing shapes by their features',  # Recognising and drawing shapes by attributes
    'mt_vJUa62bxeR': 'Drawing and making shapes',  # 2-D shapes (age 7+)
    'mt_f67qGDhyfi': 'Turning real life into maths',  # Connecting maths to real life
    'mt_iQYPw8bMfN': 'Money, length and time problems',  # Working with money
    'mt_-P1kdZhHbL': 'Comparing mass',  # Measuring mass and weight (age 4+)
    'mt_AF2BeFQwfX': 'Adding prices and giving change',  # Adding money and giving change
    'mt_skYly2Qm01': 'Ordering by length',  # Measuring length
    'mt_KaF0SQvaiu': 'Measuring length',  # Measuring length and height (age 5+)
    'mt_4lp_b5Pzik': 'Measuring capacity',  # Capacity and volume
    'mt_zd0YkB3xNj': 'Measuring mass',  # Measuring mass and weight
    'mt_pbuhUQJjtt': 'Dollars and cents',  # Money notation and units
    'mt_HhuSDxwDNM': '2, 5 and 10 times tables',  # Times tables
    'mt_AR-K72OIIO': 'Multiply and add problems',  # Multiply & Add Problems
    'mt_wQ89AEXhz3': '3, 4 and 8 times tables',  # Times tables (age 7+)
    'mt_THl9GLxwoL': 'Tens and ones',  # The two digits of a two-digit number
    'mt_aPBzD28_mT': 'Hundreds, tens and ones',  # The three digits of a three-digit number
    'mt_QqG6IdmTSE': 'Each place is ten times bigger',  # Place Value × 10 Pattern
    'mt_jY7uf0Cb7o': 'Place value to 4 digits',  # Place value of each digit
    'mt_JwP9QFv6gQ': 'Numbers to one million',  # Reading and writing numbers (age 9+)
    'mt_uM6q_KBWKy': 'Capitals for names, days and I',  # Capitals for Names, Days and I
    'mt_qzwQAOfurw': 'Grammar terms: noun, verb, tense',  # Grammar Terms: Nouns, Verbs and Tense
    'mt_wq-1OJ_8s5': 'Joining with because, when, but',  # Subordinating & Coordinating Conjunctions
    'mt_mKAZTqItRG': 'Apostrophes: missing letters, owning',  # Apostrophes: Contraction and Possession
    'mt_B8JOz79O6t': 'Grammar terms: clause, conjunction',  # Grammar Terms: Clauses and Conjunctions
    'mt_WBfj79OqXz': 'Pencil grip and lowercase letters',  # Pencil grip and lowercase letter formation
    'mt_PvU3eoikev': 'First, middle and last sounds',  # Onsets & Rimes
    'mt_F978c32kDr': 'Single letter sounds',  # Single Letter Sounds
    'mt_OgJPbGkrYk': 'Reading unusual spellings',  # Alternative Spellings for Known Sounds
    'mt_9-OHslmt1g': 'Two letters, one sound: sh, ch, th',  # Consonant Digraphs
    'mt__CMXZiPfTV': 'Reading words with endings',  # Reading Inflectional Endings
    'mt_-nj-DnW4uU': 'Consonant blends: st, cl, nd',  # Reading and spelling consonant blends
    'mt_7DEMuNxUTh': 'Splitting blends into sounds',  # Segmenting consonant clusters
    'mt_C7abt7pRr6': 'Magic e',  # Split Digraphs and Magic E
    'mt_BtMbZibZUj': 'Vowel pairs: ai, ee, oa',  # Vowel Digraphs
    'mt_fMd7v87IiI': 'Changing vowels: ow, ou, ew',  # Diphthongs and complex vowels
    'mt_a6m7PqTuJN': 'Vowels with r: ar, er, or',  # R-Controlled Vowel Sounds
    'mt_roAgL1rQRF': 'Three letters, one sound: igh, air',  # Trigraphs
    'mt_HrgDjxcWvf': 'Prefixes, suffixes and word roots',  # Prefixes and suffixes
    'mt_xjl6AEhnjk': "Characters' points of view",  # Characters' Viewpoints and Responses
    'mt_jIcgbCmziD': 'Who is this text for?',  # Identifying a text’s intended audience
    'mt_sMAcZW6vWM': 'Main ideas and note-taking',  # Main Ideas & Note-Taking
    'mt_aVZJhPbc_1': 'How features shape meaning',  # Text Features & Presentation
    'mt_vPmPulZtJG': 'Words that show characters',  # Words that show characters
    'mt_Eehl12cSnN': 'Characters and settings in depth',  # In-Depth Character and Setting Analysis
    'mt_ukLvUD8DFA': 'Inferring feelings and motives',  # Inferring Characters' Feelings and Motives
    'mt_tX0R4-4WXy': 'Themes across cultures',  # Themes Across Cultures and Traditions
    'mt_ds2TOtP8I1': 'Reporting and recounting',  # Reporting & Recounting
    'mt_BhYJZUsErp': 'Spelling by sounds',  # Segmenting words into sounds
    'mt_Jq0MjURrRC': 'Tricky words',  # Tricky words
    'mt_p_jxNLdus4': 'Same sound, different spellings',  # Alternative Spellings for Sounds
    'mt_QdMMLRYWhn': 'Adding -s, -ing, -ed, -er',  # Basic Suffixes (No Root Change)
    'mt_FYK8m6eHQm': 'Endings that change the word',  # Suffixes
    'mt_zBUcAPDRPM': 'The prefix un-',  # The Prefix un-
    'mt_37QCuGOxFe': 'Homophones and confusing words',  # Homophones & Commonly Confused Words
    'mt_HdI1y5KsBl': 'Apostrophes for many owners',  # Plural Possessive Apostrophes
    'mt_IntmJBg4VQ': 'Spelling contractions',  # Spelling Contracted Forms
    'mt_tHtjfjjFrl': 'Longer endings: -ation, -ous, -ture',  # Suffixes (age 7+)
    'mt_WzOyJFKDIu': 'Subject words',  # Domain Vocabulary Across Subject Areas
    'mt_OyOYHlZ2_T': 'Improving writing with feedback',  # Responding to Writing Feedback
    'mt_nDAcXoPa0c': 'Simple stories',  # Simple Stories with Beginning and Ending
    'mt_hp2qJ-QRBn': 'Structured information writing',  # Basic Informational Writing
    'mt_NTAc_EMeHZ': "Borrowing from books you've read",  # Borrowing from books you've read
    'mt_WKxX-b86Vr': 'Structured opinion writing',  # Structured Opinion Writing
    'mt_v5DyOEpbbr': 'Choosing form and tone',  # Choosing Form and Tone for Your Audience
    'mt_pis4novXWQ': 'Editing on your own',  # Independent Revising and Editing
    # Year 4
    'mt_mpS-JK_p_m': 'Written adding and subtracting to 4 digits',  # Adding and subtracting (age 8+)
    'mt_ChjMU2GDJa': 'Column graphs and time graphs',  # Bar graphs
    'mt_TqDq6jyOmL': 'Tenths and hundredths as decimals',  # Decimal equivalents of tenths and hundredths
    'mt_W17Kbwm0-u': 'Reading and writing decimals',  # Decimal Notation
    'mt_Ep7TDFuYUa': 'Equivalent fractions',  # Equivalent fractions on a number line
    'mt_ebPelt-qAl': 'Making equivalent fractions',  # Equivalent fractions (age 9+)
    'mt_DRlbMok2lT': 'Halves and quarters as decimals',  # Fraction-Decimal Equivalents
    'mt_LBT-9jz7kR': 'Straight, reflex and full-turn angles',  # Straight, reflex and revolution angles
    'mt_8xVHooT4aI': 'Using maths in real problems',  # Real-World Maths Modelling
    'mt_y1n0Zwhoca': 'Area in squares',  # Area (age 8+)
    'mt_wE7-Gs9ENL': 'Measuring perimeter',  # Measuring Perimeters
    'mt_WtcFrxGOgw': 'Perimeter problems',  # Perimeters of polygons
    'mt_4m8BimI4G5': 'Times with am and pm',  # a.m. and p.m. times
    'mt_d8al9JcajP': 'Changing units',  # Converting whole-number metric and time units
    'mt_mFJ-2ZF6Tk': 'Working with measures and money',  # Estimating, comparing and calculating measures and money
    'mt_K5jM7vlVhA': 'Times tables to 10 × 10',  # All times tables to 12×12
    'mt_18fK9sQdIz': 'Multiplying by a one-digit number',  # Written Multiplication
    'mt_MCu_SNg_OW': 'Division with remainders',  # Short division with remainders
    'mt_p-nbe0w_lf': 'Multi-step word problems',  # Multi-step four-operation word problems (with remainders)
}
KEEP_CAPITALS = {'I', '3-D', '2-D', 'English'}

# (topic, old words, new words) in the English description
TEXTS = [
    ('mt_s2mfRBoTal', 'within 10 at the first stage (as in Ontario Grade 1), extending to within 20 (as in England Year 1 and Australian Year 2)', 'within 10 first, then within 20'),
    ('mt_Xp-rj46S2w', 'halves, thirds, and fourths', 'halves, thirds and quarters'),
    ('mt_g3W0mdADVu', 'halves and quarters (fourths)', 'halves and quarters'),
    ('mt_Qcp2d_kuta', 'cuboids', 'rectangular prisms'),
    ('mt_MqqR7VUoz1', 'trapezoids', 'trapeziums'),
    ('mt_TdV9YGJEoY', 'anti-clockwise', 'anticlockwise'),
    ('mt_AF2BeFQwfX', 'main and smaller currency units', 'dollars and cents'),
    ('mt_e7tLi9SCIE', 'centimetres, inches', 'centimetres, metres'),
    ('mt_pbuhUQJjtt', 'the main and smaller units of the local currency (for example £ and p, or $ and c), knowing that 100 of the smaller unit make 1 of the main unit', 'dollars and cents ($ and c), knowing that 100 cents make $1'),
    ('mt_qzwQAOfurw', 'Year 2 grammatical', 'grammatical'),
    ('mt_B8JOz79O6t', 'Year 3 grammatical', 'grammatical'),
    ('mt_37QCuGOxFe', ' across Year 3–4 pairs', ''),
    ('mt_37QCuGOxFe', ' and Year 5–6 pairs', ', and pairs'),
    ('mt_tHtjfjjFrl', 'Year 3–4 productive', 'productive'),
    ('mt_K5jM7vlVhA', 'up to 12 × 12', 'up to 10 × 10'),
    ('mt_mFJ-2ZF6Tk', 'pounds and pence', 'dollars and cents'),
    ('mt_y1n0Zwhoca', ' (square cm, square m, square in, square ft)', ' (square centimetres, square metres)'),
    ('mt_4m8BimI4G5', '. Roman-numeral clock faces and the 24-hour clock are covered in Roman numeral and 24-hour clocks', ''),
    ('mt_ChjMU2GDJa', 'bar charts', 'column graphs'),
]
# English reasons that were missing, or that talk about the source's own editing
REASONS = {
    ('mt_glPPG-kTQY', 'mt_m1W6nTQJ2b'): 'Adding ones to a two-digit number extends adding within 20',
    ('mt_W3VOAuFwVw', 'mt_aHAM29nidj'): 'Growing patterns need skip counting by a constant; counting in 3s is one example',
    ('mt__h7hvT4tEb', 'mt_yqAL6O5i_v'): 'Counting a set helps when comparing groups, but children can also compare by matching',
    ('mt_kxeuXm6EyC', 'mt_ebQURBOsM5'): 'The investigation collects its own data; spreadsheet entry goes beyond the core',
    ('mt_Xp-rj46S2w', 'mt_hyvHv2BCwb'): '"More shares make smaller shares" is helpful, but not a prerequisite',
    ('mt_Xp-rj46S2w', 'mt_g3W0mdADVu'): 'Extends partitioning from halves and quarters to include thirds',
    ('mt_AR-K72OIIO', 'mt_Zdv-b-iW5K'): 'One-step multiplication and division problems are a helpful teaching step',
    ('mt_9L3NQqgqRd', 'mt_8gy7uxRlF6'): 'Representing numbers past 100 relies on knowing that ten tens make a hundred',
    ('mt_qzwQAOfurw', 'mt_TfOiog-ALs'): 'Later grammar terms build on the first ones',
    ('mt_B8JOz79O6t', 'mt_qzwQAOfurw'): 'Clause and conjunction terms build on earlier grammar terms',
    ('mt_ZhvwM6LMBL', 'mt__KHQttMde3'): 'Knowing more letter-sound matches supports reading more texts',
    ('mt_YKkCM63fSC', 'mt_frDIaXzWbx'): 'Recognising letter forms supports reading words by sight',
    ('mt_V-ldQp56bF', 'mt_ZhvwM6LMBL'): 'Expressive reading requires accurate, increasingly automatic word reading',
    ('mt_jIcgbCmziD', 'mt_HF1t82HCJu'): 'Knowing text purposes supports reasoning about audience',
    ('mt_sMAcZW6vWM', 'mt_QCWWmDMYZR'): 'Summarising several paragraphs builds on finding the focus of each one',
    ('mt_KmPZ5diLEP', 'mt_xjl6AEhnjk'): 'Analysing traits and motivations builds on points of view and comparison',
    ('mt_ukLvUD8DFA', 'mt_zlSoIKPyId'): 'Evidence for an inference comes from knowing what happened in the story',
    ('mt_4A7FYmvVhA', 'mt_mB7DVai-Uf'): 'Listening to others supports describing clearly to them',
    ('mt_w2_oralvis1', 'mt_4A7FYmvVhA'): 'Presenting with visuals builds on describing clearly aloud',
    ('mt_FYK8m6eHQm', 'mt_QdMMLRYWhn'): 'Suffix rules build on basic suffix spelling',
    ('mt_37QCuGOxFe', 'mt_p_jxNLdus4'): 'Homophones build on choosing between spellings of the same sound',
    ('mt_tHtjfjjFrl', 'mt_FYK8m6eHQm'): 'Longer suffixes build directly on the rules that change the root word',
    ('mt_v5DyOEpbbr', 'mt_AvJMWQbDsr'): 'Organising paragraphs supports writing clearly for a reader',
    ('mt_AHXePdicRf', 'mt_AvJMWQbDsr'): 'Paragraphs help with longer pages, but a short caption page does not need them',
}
# Applied to every English reason. "Y1" and "Y2" there are English school years, one ahead of ours.
REASON_WORDS = [
    (r'^(Basic prerequisite|Softened) \(Ontario G1 readiness review\): ', ''),
    (r' \((re-pointed|from retired)[^)]*\)', ''),
    (r' from Year [12]\b', ''),
    (r'\bY\d(-\d)? ', 'earlier '),
    (r' from Y1$', ''),
    (r'\bhalves/fourths\b', 'halves and quarters'),
    (r'\bmath\b', 'maths'),
    (r'\banti-clockwise\b', 'anticlockwise'),
]
NOT_AUSTRALIAN = re.compile(r"£|\bpence\b|\bpounds?\b|\binch|\bfourths?\b|\bmath\b|\bcolor|\btrapezoid|\bcuboid|\bcenter\b|\bgray\b|"
                            r'\b(Ontario|England|Grade \d|GB|UK|Y\d|G\d)\b|retired|re-pointed|Softened')


def load(name, folder):
    data = (Path(folder) / name).read_bytes() if folder else urllib.request.urlopen(URL + name, timeout=60).read()
    if hashlib.sha256(data).hexdigest() != SHA256[name]:
        sys.exit(f'{name} is not the pinned version')
    return json.loads(data)


def sentence_case(name):
    first, *rest = name.replace('&', 'and').replace('’', "'").split(' ')
    if '-' in first and first not in KEEP_CAPITALS:
        first = first.capitalize()
    return ' '.join([first] + [w if w in KEEP_CAPITALS else w.lower() for w in rest])


def reword(text, table):
    for old, new in table:
        text = re.sub(old, new, text)
    return text[:1].upper() + text[1:]


def order(ids, before):
    """Every topic after its prerequisites. Stops if there is a cycle."""
    done, stack, out = set(), set(), []

    def visit(i, path):
        if i in done:
            return
        if i in stack:
            sys.exit('Cycle: ' + ' < '.join(path[path.index(i):] + [i]))
        stack.add(i)
        for p in sorted(before.get(i, ())):
            visit(p, path + [i])
        done.add(i)
        out.append(i)
    for i in sorted(ids):
        visit(i, [])
    return out


def main():
    args = argparse.ArgumentParser()
    args.add_argument('--source')
    args.add_argument('--report', action='store_true')
    args = args.parse_args()
    topics = {t['id']: t for t in load('topics.json', args.source)['topics']}
    source_links = {}
    for d in load('dependencies.json', args.source)['dependencies']:
        key = d['topicId'], d['prerequisiteId']
        if key in source_links:
            sys.exit(f'Link twice in the source: {key}')
        source_links[key] = dict(d)
    zh = json.loads((ROOT / 'data/map-zh.json').read_text('utf-8'))

    codes = {i: [m for m in map(CODE.fullmatch, t['standards']) if m] for i, t in topics.items()}
    year = {}
    for i, t in topics.items():
        years = [YEARS.get(m[2], 9) for m in codes[i]]
        if t['subject'] in SUBJECTS and years and min(years) <= 3:
            year[i] = min(years)

    links, changed = {k: dict(v) for k, v in source_links.items()}, {}
    for what, topic, before, why, *reason in CHANGES:
        key = topic, before
        if (key in links) == (what == 'add'):
            sys.exit(f'CHANGES does not fit the source any more: {what} {key}')
        if what == 'drop':
            del links[key]
        elif what == 'add':
            links[key] = {'strength': 'hard', 'reason': reason[0]}
        else:
            if links[key]['strength'] == what:
                sys.exit(f'Already {what}: {key}')
            links[key]['strength'] = what
        changed[key] = what, why

    # Hard prerequisites from outside, as far back as they go
    chosen, new = set(year), set(year)
    while new:
        new = {b for (t, b), d in links.items() if t in new and d['strength'] == 'hard' and topics[b]['subject'] in SUBJECTS} - chosen
        chosen |= new
    first = set(chosen)  # Foundation to Year 3, and what it needs
    year.update({i: NEXT for i, t in topics.items() if t['subject'] == 'Mathematics' and i not in first | LEFT_OUT and min((int(m[2]) for m in codes[i] if m[2] != 'F'), default=0) == NEXT})
    new = set(year) - first
    while new - chosen:
        chosen |= new
        new = {b for (t, b), d in links.items() if t in new and d['strength'] == 'hard' and topics[b]['subject'] in SUBJECTS} - chosen
    links = {k: d for k, d in links.items() if k[0] in chosen and k[1] in chosen and (k[0] not in first or k[1] in first)}  # Year 4 never stands in front of an earlier year

    both = {i: {b for (t, b) in links if t == i} for i in chosen}
    order(chosen, both)  # soft links may not make a cycle either
    hard = {i: {b for b in both[i] if links[i, b]['strength'] == 'hard'} for i in chosen}
    sequence = order(chosen, hard)

    # Height on the map. Outside topics go by age, but never below what they need or above what needs them.
    level = {i: NEXT for i in chosen - first} | year
    for i in sequence:
        if i not in level:
            low = max((level[b] for b in hard[i]), default=0)
            high = min(year[t] for t in after(i, hard) if t in year)
            level[i] = max(min(max(topics[i]['ageRangeStart'] - 5, low), high), 0)

    problems = []
    out_topics = []
    for i in sorted(chosen, key=lambda i: (topics[i]['subject'] != 'Mathematics', topics[i]['domain'], level[i], i)):
        t, desc = topics[i], topics[i]['description']
        for topic, old, new_words in TEXTS:
            if topic == i:
                if old not in desc:
                    problems.append(f'TEXTS does not fit: {i} {old}')
                desc = desc.replace(old, new_words)
        words = zh['topics'].get(i)
        if not words or len(words) != 2 or not all(words):
            problems.append(f'No Chinese for {i} {t["name"]}')
            words = ['', '']
        out_topics.append({
            'id': i, 'name': NAMES.get(i) or sentence_case(t['name']), 'subject': SUBJECTS[t['subject']], 'domain': t['domain'],
            'year': year.get(i), 'level': level[i], 'codes': sorted(m[1] for m in codes[i]), 'desc': desc, 'zh': words[0], 'done': words[1]})
    names = [(t['subject'], t['name']) for t in out_topics]
    problems += [f'Name used twice: {n}' for n in sorted(set(names)) if names.count(n) > 1]

    out_links = []
    for (t, b), d in sorted(links.items()):
        why = zh['links'].get(f'{t} < {b}')
        if not why:
            problems.append(f'No Chinese for link {t} < {b}')
        reason = REASONS.get((t, b)) or reword(d.get('reason') or '', REASON_WORDS)
        if not reason:
            problems.append(f'No reason for {t} < {b}')
        link = {'to': t, 'from': b, 'strength': d['strength'], 'reason': reason, 'zh': why}
        if (t, b) in changed:
            link['changed'] = changed[t, b][0]
        out_links.append(link)

    problems += [f'Chinese for an unknown topic: {i}' for i in zh['topics'] if i not in chosen]
    problems += [f'Chinese for an unknown link: {k}' for k in zh['links'] if tuple(k.split(' < ')) not in links]
    problems += [f'Not in the map: {i}' for table in (NAMES, dict.fromkeys(x[0] for x in TEXTS)) for i in table if i not in chosen]
    problems += [f'Not in the map: {k}' for k in REASONS if k not in links]
    for text in [x for t in out_topics for x in (t['name'], t['desc'])] + [x['reason'] for x in out_links]:
        if NOT_AUSTRALIAN.search(text):
            problems.append(f'Not Australian wording: {text}')
    if problems:
        sys.exit('\n'.join(problems))

    head = {
        'title': 'Knowledge map: maths and English, Foundation to Year 3, and maths of Year 4 (Australian Curriculum v9)',
        'source': f'https://github.com/withmarbleapp/os-taxonomy/tree/{COMMIT}',
        'attribution': 'Marble Skill Taxonomy (v1) · © Generative Spark, Inc. (Marble) · https://withmarble.com · licensed under ODbL 1.0 (database) and CC BY-SA 4.0 (content).',
        'modified': 'Modified: chosen for Australia, some links changed, wording changed, Chinese added. See data/README.md.',
    }
    one = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
    lines = [f'"{k}":{one(v)}' for k, v in head.items()]
    lines += [f'"{k}":[\n' + ',\n'.join(map(one, rows)) + '\n]' for k, rows in (('topics', out_topics), ('links', out_links))]
    (ROOT / 'data/map.js').write_text('const MAP = {\n' + ',\n'.join(lines) + '\n};\nif (typeof module !== \'undefined\') module.exports = MAP;\n', 'utf-8')
    print(f'{len(out_topics)} topics ({len(year)} in the Australian Curriculum), {len(out_links)} links '
          f'({sum(x["strength"] == "hard" for x in out_links)} hard). Checks passed.', file=sys.stderr)
    if args.report:
        report(topics, source_links, links, changed, year, level, codes, {t['id']: t['name'] for t in out_topics}, args.source)


def after(i, hard):
    """Everything that needs i, near or far."""
    found, new = set(), {i}
    while new:
        new = {t for t, needs in hard.items() if needs & new} - found
        found |= new
    return found


def report(topics, source_links, links, changed, year, level, codes, names, folder):
    name = lambda i: names.get(i) or topics[i]['name']
    where = lambda i: YEAR_NAMES[year[i]] if i in year else '课纲外'
    same = [k for k in source_links if k[0] in year and k[1] in year and topics[k[0]]['subject'] == topics[k[1]]['subject']]
    outside = {b for t, b in source_links if t in year and b not in year}
    print(f'## 重数\n\n- 范围内知识点 {len(year)}：数学 {sum(topics[i]["subject"] == "Mathematics" for i in year)}，英文 {sum(topics[i]["subject"] == "English" for i in year)}')
    print(f'- 两科内部的关系 {len(same)} 条；范围外的前置知识点 {len(outside)} 个')
    extra = sorted(set(names) - set(year), key=name)
    print(f'- 收进来的范围外知识点 {len(extra)} 个：' + '、'.join(name(i) + ('（课纲里更晚才有）' if codes[i] else '') for i in extra))

    print('\n## 没有任何知识点的课纲条目\n')
    used, total = {m[1] for i in year for m in codes[i]}, 0
    curricula = load('curriculum-standards.json', folder)['curricula']
    for s in next(c for c in curricula if c['slug'] == 'acara-v9')['topics']:
        m = CODE.fullmatch(s['key'])
        if m and (m[2] in YEARS or m[1].startswith(f'AC9M{NEXT}')):
            total += 1
            if m[1] not in used:
                print(f'- {m[1]}：{s["data"]["description"]}')
    print(f'\n（共 {total} 条课纲条目，{total - len(used & {c for c in used if c[4] in YEARS or c.startswith(f'AC9M{NEXT}')})} 条没有对应）')

    for title, table in (('原数据里', source_links), ('改完以后', links)):
        print(f'\n## 后面年级排在前面的关系（{title}）\n')
        for strength in 'hard', 'soft':
            rows = [k for k, d in table.items() if d['strength'] == strength and k[0] in year and k[1] in year and year[k[1]] > year[k[0]]]
            print(f'{strength}，{len(rows)} 条：\n')
            for t, b in sorted(rows, key=lambda k: name(k[1])):
                print(f'- {name(b)}（{where(b)}）→ {name(t)}（{where(t)}）')
            print()

    for title, table, ids in (('原数据的范围内', {k: 1 for k in source_links if k[0] in year and k[1] in year}, year), ('改完以后', links, names)):
        linked = {i for k in table for i in k}
        print(f'\n## 前后都没有连线（{title}）\n')
        for i in sorted(set(ids) - linked, key=name):
            print(f'- {name(i)}（{where(i)}）')

    print('\n## 别的科目里的 hard 前置，没有收\n')
    for (t, b), d in source_links.items():
        if t in names and d['strength'] == 'hard' and topics[b]['subject'] not in SUBJECTS:
            print(f'- {topics[b]["name"]}（{topics[b]["subject"]}）→ {name(t)}')

    print('\n## 改过的关系\n')
    label = {'drop': '删掉', 'soft': '改成最好先会', 'hard': '改成必须先会', 'add': '新加，必须先会'}
    for (t, b), (what, why) in changed.items():
        print(f'- {label[what]}：{name(b)} → {name(t)}。{why}')


if __name__ == '__main__':
    main()
