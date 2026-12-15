/* =====================================================================
   FROM CHRIS'S SHELF (gg-shelf.js)
   Links between the Book Library (/library/) and the When Life Changes guides and
   practices. Each line: "tool:id": [book numbers]. Tools: maple, aspen,
   pine, birch, oak, sequoia, willow (When Life Changes guides) and practice
   (the shared practice library). Matched by topic in the Library session
   (October 2026); Pine, Birch, and Sequoia added in GWG BLD 745.
   LINKS pairs books with a guide or practice as further reading. Since GWG BLD 787, shelf books are also sources: Grounded writes Learn videos, practices, and pages in its own words from them, credited in shared/gg-sources.js with a link to the book's card. USED lists those pieces for each book, and the book's card in the Library shows them beside the guides and practices.
   To fix a match, edit the list here.
   ===================================================================== */
(function () {
  var BOOKS = {
"BD-001": [
"Breath",
"James Nestor"
],
"BD-002": [
"The Wim Hof Method",
"Wim Hof"
],
"BD-003": [
"Protocols",
"Andrew D. Huberman"
],
"BD-004": [
"Spark",
"John J. Ratey"
],
"BD-005": [
"Endure",
"Alex Hutchinson"
],
"BD-006": [
"Running and Being",
"George Sheehan"
],
"BD-007": [
"Stretch Book",
"Jim and Phil Wharton"
],
"BD-008": [
"The New Primal Blueprint",
"Mark Sisson"
],
"BD-010": [
"The End of Alzheimer's",
"Dale E. Bredesen"
],
"BD-014": [
"Ayurveda Beginner's Guide",
"Susan Weis-Bohlen"
],
"BD-017": [
"The Music Physician for Times to Come",
"Don Campbell"
],
"BD-023": [
"A Child Is Born",
"Lennart Nilsson"
],
"CD-001": [
"Life Together",
"Dietrich Bonhoeffer"
],
"CD-006": [
"Revelations of Divine Love",
"Julian of Norwich"
],
"CD-007": [
"The Celtic Spirit",
"Caitlin Matthews"
],
"CD-008": [
"The Celtic Wheel of the Year",
"Tess Ward"
],
"CD-009": [
"Common Prayer: Pocket Edition",
"Claiborne, Wilson-Hartgrove, and Okoro"
],
"CD-012": [
"Tattoos on the Heart",
"Gregory Boyle"
],
"CD-022": [
"Walking with God through Pain and Suffering",
"Timothy Keller"
],
"CD-024": [
"A Meal with Jesus",
"Tim Chester"
],
"CD-025": [
"When God Doesn't Answer Your Prayer",
"Jerry Sittser"
],
"CD-040": [
"Seasons of Life",
"Charles R. Swindoll"
],
"CD-044": [
"The Shack",
"Wm. Paul Young"
],
"CM-001": [
"Self-Compassion",
"Kristin Neff"
],
"CM-002": [
"Mindful Compassion",
"Paul Gilbert and Choden"
],
"CM-003": [
"A Fearless Heart",
"Thupten Jinpa"
],
"CM-004": [
"Radical Compassion",
"Tara Brach"
],
"CM-005": [
"Training in Compassion",
"Norman Fischer"
],
"CM-006": [
"Opening to You",
"Norman Fischer"
],
"CM-007": [
"Sabbath",
"Wayne Muller"
],
"CM-008": [
"Call Me by My True Names",
"Thich Nhat Hanh"
],
"CM-009": [
"The Heart of the Buddha's Teaching",
"Thich Nhat Hanh"
],
"CM-011": [
"Real Love",
"Sharon Salzberg"
],
"CM-012": [
"Buddha's Brain",
"Rick Hanson"
],
"CM-013": [
"Refuge Recovery",
"Noah Levine"
],
"CM-014": [
"Walk in a Relaxed Manner",
"Joyce Rupp"
],
"CM-015": [
"20-Minute Retreats",
"Rachel Harris"
],
"CM-017": [
"The Tao of Pooh",
"Benjamin Hoff"
],
"CM-019": [
"The Power of TED",
"David Emerald"
],
"CM-020": [
"Ikigai",
"Hector Garcia and Francesc Miralles"
],
"CM-021": [
"The Little Book of Hygge",
"Meik Wiking"
],
"CP-002": [
"Spiritual Care in Practice",
"George Fitchett and Steve Nolan"
],
"CP-003": [
"How to Get the Most Out of Clinical Pastoral Education",
"Gordon J. Hilsman"
],
"CP-004": [
"Spiritual Care in Common Terms",
"Gordon J. Hilsman"
],
"CP-005": [
"Pastoral Care: An Essential Guide",
"John Patton"
],
"CP-006": [
"Hospital Ministry",
"Lawrence E. Holst"
],
"CP-007": [
"Here If You Need Me",
"Kate Braestrup"
],
"CP-008": [
"Kitchen Table Wisdom",
"Rachel Naomi Remen"
],
"CP-009": [
"My Grandfather's Blessings",
"Rachel Naomi Remen"
],
"CP-010": [
"Motivational Interviewing in Health Care",
"Rollnick, Miller, and Butler"
],
"CP-011": [
"Essential Interviewing",
"Evans, Hearn, Uhlemann, and Ivey"
],
"CP-012": [
"Addiction and Pastoral Care",
"Sonia E. Waters"
],
"CP-013": [
"Stages of Faith",
"James W. Fowler"
],
"CP-014": [
"Trauma Stewardship",
"Laura van Dernoot Lipsky"
],
"CP-015": [
"The Couple Checkup",
"Olson, Olson-Sigg, and Larson"
],
"CP-016": [
"Prepare/Enrich Resource Kit",
"David Olson"
],
"CP-018": [
"Restorative Practices of Wellbeing",
"Kram"
],
"CP-019": [
"Facing Messy Stuff in the Church",
"Kenneth L. Swetland"
],
"DY-001": [
"Dying Well",
"Ira Byock"
],
"DY-002": [
"The Four Things That Matter Most",
"Ira Byock"
],
"DY-003": [
"The In-Between",
"Hadley Vlahos"
],
"DY-004": [
"The Grace in Dying",
"Kathleen Dowling Singh"
],
"DY-005": [
"The American Book of Living and Dying",
"Richard Groves and Anne Klauser"
],
"DY-006": [
"Hospice Chaplain, Interrupted",
"Kinder-Pyle"
],
"DY-007": [
"Life After Life",
"Raymond A. Moody Jr."
],
"DY-008": [
"Journey of Souls",
"Michael Newton"
],
"DY-009": [
"Heaven Is for Real",
"Todd Burpo"
],
"DY-011": [
"It's OK That You're Not OK",
"Megan Devine"
],
"DY-012": [
"How to Carry What Can't Be Fixed",
"Megan Devine"
],
"DY-013": [
"Healing After Loss",
"Martha Whitmore Hickman"
],
"DY-014": [
"When Hello Means Goodbye",
"Pat Schwiebert and Paul Kirk"
],
"DY-015": [
"The Memory Box",
"Joanna Rowland"
],
"DY-016": [
"Cry, Heart, But Never Break",
"Glenn Ringtved"
],
"LT-001": [
"The Boy, the Mole, the Fox and the Horse",
"Charlie Mackesy"
],
"LT-002": [
"The Rabbit Listened",
"Cori Doerrfeld"
],
"LT-003": [
"Where the Wild Things Are",
"Maurice Sendak"
],
"LT-004": [
"Guess How Much I Love You",
"Sam McBratney"
],
"LT-008": [
"The Rainbow Fish",
"Marcus Pfister"
],
"LT-009": [
"The Little Soul and the Sun",
"Neale Donald Walsch"
],
"LT-011": [
"The Children's Illustrated Bible",
"Selina Hastings"
],
"LT-012": [
"My First Message",
"Eugene H. Peterson"
],
"LT-013": [
"Chicken Soup for the Teenage Soul",
"Jack Canfield et al."
],
"LT-018": [
"The Secret Garden",
"Frances Hodgson Burnett"
],
"LT-019": [
"The Chronicles of Narnia",
"C. S. Lewis"
],
"LT-020": [
"Roar! A Christian Family Guide to the Chronicles of Narnia",
"Heather and David Kopp"
],
"LT-022": [
"The Hate U Give",
"Angie Thomas"
],
"LT-023": [
"Zen and the Art of Motorcycle Maintenance",
"Robert M. Pirsig"
],
"LT-024": [
"Wild",
"Cheryl Strayed"
],
"LT-025": [
"Beautiful Boy",
"David Sheff"
],
"LT-026": [
"Tweak",
"Nic Sheff"
],
"LT-027": [
"True Love",
"Robert Fulghum"
],
"LT-029": [
"Between a Rock and a Hard Place",
"Aron Ralston"
],
"LT-047": [
"Devotions",
"Mary Oliver"
],
"LT-048": [
"Wild Honey, Tough Salt",
"Kim Stafford"
],
"LT-049": [
"Made of Rivers",
"Emory Hall"
],
"LT-053": [
"Just Folks",
"Edgar A. Guest"
],
"NA-002": [
"The Inner Life of Animals",
"Peter Wohlleben"
],
"NA-003": [
"The Secret Wisdom of Nature",
"Peter Wohlleben"
],
"NA-004": [
"Nature as Spiritual Practice",
"Steven Chase"
],
"NA-005": [
"A Field Guide to Nature as Spiritual Practice",
"Steven Chase"
],
"NA-008": [
"Your Guide to Forest Bathing",
"M. Amos Clifford"
],
"NA-009": [
"Forest Church",
"Bruce Stanley"
],
"NA-010": [
"Walking Your Blues Away",
"Thom Hartmann"
],
"NA-013": [
"The Living Mountain",
"Nan Shepherd"
],
"OD-016": [
"The Encyclopedia of Organic Gardening",
"J. I. Rodale"
],
"PM-020": [
"Many Colors",
"Soong-Chan Rah"
],
"PM-022": [
"They Like Jesus but Not the Church",
"Dan Kimball"
],
"PM-024": [
"Restoring the Fallen",
"Wilson, Friesen, and Paulson"
],
"PS-001": [
"Love's Executioner",
"Irvin D. Yalom"
],
"PS-002": [
"Momma and the Meaning of Life",
"Irvin D. Yalom"
],
"PS-003": [
"Existential Psychotherapy",
"Irvin D. Yalom"
],
"PS-004": [
"The Gift of Therapy",
"Irvin D. Yalom"
],
"PS-007": [
"Man's Search for Meaning",
"Viktor E. Frankl"
],
"PS-008": [
"Man's Search for Ultimate Meaning",
"Viktor E. Frankl"
],
"PS-009": [
"The Body Keeps the Score",
"Bessel van der Kolk"
],
"PS-010": [
"The Emotional Life of Your Brain",
"Richard J. Davidson"
],
"PS-011": [
"The Mind's Own Physician",
"Kabat-Zinn and Davidson"
],
"PS-012": [
"Mindfulness, Acceptance, and Positive Psychology",
"Kashdan and Ciarrochi"
],
"PS-013": [
"Spirituality, Religion, and Cognitive-Behavioral Therapy",
"David H. Rosmarin"
],
"PS-014": [
"Internal Family Systems Therapy",
"Richard C. Schwartz and Martha Sweezy"
],
"PS-015": [
"Why Zebras Don't Get Ulcers",
"Robert M. Sapolsky"
],
"PS-018": [
"Recapture the Rapture",
"Jamie Wheal"
],
"PS-022": [
"Letting Go",
"David R. Hawkins"
],
"PS-024": [
"Meeting the Shadow",
"Connie Zweig and Jeremiah Abrams"
],
"PS-025": [
"Meeting the Shadow on the Spiritual Path",
"Connie Zweig"
],
"PS-026": [
"The Inner Work of Age",
"Connie Zweig"
],
"PS-028": [
"Psychology",
"David G. Myers"
],
"SH-006": [
"Desert Exile",
"Yoshiko Uchida"
],
"SH-007": [
"American Indian Politics and the American Political System",
"David E. Wilkins"
],
"SH-009": [
"The Freedom Writers Diary",
"The Freedom Writers with Erin Gruwell"
],
"SH-012": [
"Fish!",
"Lundin, Paul, and Christensen"
],
"SH-013": [
"The Path",
"Laurie Beth Jones"
],
"TH-055": [
"The Wisdom of Proverbs, Job and Ecclesiastes",
"Derek Kidner"
],
"TH-056": [
"Interpreting the Psalms",
"Mark D. Futato"
],
"WR-004": [
"The Analects of Confucius",
"Confucius"
],
"WR-005": [
"The Essential Rumi",
"Coleman Barks"
],
"WR-006": [
"I and Thou",
"Martin Buber"
]
};
  var LINKS = {
"willow:miracle": [
"DY-005",
"CD-006",
"CD-025"
],
"willow:punish": [
"DY-005"
],
"willow:comeback": [
"DY-005"
],
"willow:afraid": [
"DY-003",
"PS-013",
"DY-005"
],
"willow:forgive": [
"DY-002",
"DY-001",
"DY-005"
],
"willow:burden": [
"DY-005",
"CP-014",
"PS-024"
],
"willow:end": [
"DY-006",
"DY-005",
"CP-004"
],
"willow:notready": [
"DY-004",
"DY-002",
"DY-006"
],
"willow:estranged": [
"DY-002",
"DY-001",
"DY-006"
],
"willow:conflict": [
"DY-002",
"DY-001",
"DY-006"
],
"willow:parent": [
"DY-001",
"DY-002",
"DY-005"
],
"willow:signs": [
"DY-001",
"PS-002",
"PS-001"
],
"willow:starving": [
"PS-015",
"CP-012",
"CP-010"
],
"willow:hear": [
"DY-006",
"DY-005",
"CP-004"
],
"willow:visions": [
"DY-003",
"DY-007",
"DY-008"
],
"willow:hanging": [
"DY-004",
"DY-002",
"DY-006"
],
"willow:rally": [
"DY-004",
"DY-002",
"DY-006"
],
"willow:kids": [
"DY-006",
"DY-005",
"CP-004"
],
"willow:notthere": [
"DY-005",
"PS-001",
"PS-003"
],
"willow:firsthour": [
"DY-002",
"DY-013",
"CP-007"
],
"willow:official": [
"DY-013",
"CP-009",
"NA-009"
],
"willow:relief": [
"DY-005",
"CM-001",
"CM-002"
],
"oak:anxiety": [
"PS-015",
"BD-001",
"PS-010"
],
"oak:sadness": [
"PS-013",
"PS-010",
"PS-014"
],
"oak:loneliness": [
"CM-011",
"WR-006",
"CD-001"
],
"oak:burnout": [
"CP-014",
"PS-015"
],
"oak:anger": [
"PS-010",
"PS-014",
"LT-003"
],
"oak:shame": [
"CM-001",
"CM-002",
"CM-004"
],
"oak:lost": [
"PS-010",
"PS-022",
"CM-004"
],
"oak:suicidal-self": [
"DY-011",
"PS-013",
"NA-010"
],
"oak:suicidal-other": [
"PS-013",
"PS-003",
"PS-010"
],
"oak:escalating": [
"CP-002",
"CP-006",
"CP-008"
],
"oak:domestic-violence": [
"PS-009",
"LT-027"
],
"oak:past-abuse": [
"PS-009",
"PS-014"
],
"oak:spouse-death": [
"LT-027",
"DY-011",
"DY-012"
],
"oak:parent-death": [
"DY-011",
"DY-012",
"DY-013"
],
"oak:child-death": [
"DY-014"
],
"oak:pregnancy-loss": [
"DY-014"
],
"oak:suicide-loss": [
"DY-011",
"DY-012",
"DY-013"
],
"oak:dying-loved": [
"CP-007",
"DY-006",
"DY-005"
],
"oak:ambiguous-loss": [
"BD-010",
"DY-002",
"LT-025"
],
"oak:grief-days": [
"DY-013"
],
"oak:pet-death": [
"DY-011",
"DY-012",
"DY-013"
],
"oak:diagnosis": [
"CP-002",
"CP-006",
"CP-008"
],
"oak:chronic": [
"BD-007",
"CP-002",
"CP-006"
],
"oak:own-death": [
"DY-001",
"PS-003",
"CP-009"
],
"oak:eol-plan": [
"DY-001",
"CP-009",
"CP-008"
],
"oak:bedside": [
"DY-006",
"DY-005",
"CP-004"
],
"oak:after-death": [
"DY-013"
],
"oak:addiction": [
"CP-012",
"CP-010",
"CM-013"
],
"oak:caregiving": [
"CP-014"
],
"oak:dementia-care": [
"CP-014",
"BD-010",
"CD-022"
],
"oak:divorce": [
"LT-053",
"WR-004",
"DY-002"
],
"oak:marriage-strain": [
"CP-015",
"CP-016",
"LT-027"
],
"oak:betrayal": [
"PS-015",
"LT-027",
"BD-014"
],
"oak:infertility": [
"DY-014",
"LT-027"
],
"oak:estrangement": [
"DY-002"
],
"oak:aging-parents": [
"CP-014",
"PS-026",
"CD-040"
],
"oak:empty-nest": [
"PS-026"
],
"oak:struggling-child": [
"PS-013",
"PS-010",
"PS-014"
],
"oak:job-loss": [
"PS-002",
"TH-055",
"DY-011"
],
"oak:retirement": [
"PS-026"
],
"oak:career-change": [
"CP-013",
"CP-008",
"CM-019"
],
"oak:faith-crisis": [
"CP-013",
"PS-008",
"PS-013"
],
"oak:leaving-faith": [
"PS-025",
"CP-019"
],
"oak:spiritual-dryness": [
"CD-025",
"CP-013",
"PS-008"
],
"oak:moral-injury": [
"CP-014",
"PS-014",
"CM-001"
],
"oak:forgiveness": [
"CD-044",
"CP-013",
"PS-008"
],
"oak:church-hurt": [
"PS-009",
"PS-025",
"PS-014"
],
"oak:political-division": [
"LT-053",
"WR-004",
"DY-002"
],
"oak:immigration": [
"SH-006",
"PS-022",
"CM-002"
],
"oak:community-violence": [
"PS-014",
"CP-007",
"CP-014"
],
"oak:disaster": [
"LT-025",
"CP-012",
"CP-010"
],
"oak:news-overwhelm": [
"PS-014",
"PS-012",
"PS-015"
],
"oak:prejudice": [
"SH-007",
"PM-020",
"SH-006"
],
"oak:trauma": [
"PS-009",
"BD-001",
"PS-014"
],
"oak:disability": [
"CP-007",
"CD-022",
"CP-002"
],
"oak:assault": [
"PS-009"
],
"oak:newparent": [
"PS-013",
"PS-012",
"PS-015"
],
"oak:incarceration": [
"LT-053",
"WR-004",
"DY-002"
],
"oak:moving": [
"CM-011",
"CP-002",
"CP-006"
],
"oak:military": [
"CP-014",
"CP-008",
"PS-007"
],
"oak:self-harm": [
"CP-008",
"NA-010",
"CP-002"
],
"oak:eating": [
"PS-015",
"BD-014",
"BD-008"
],
"oak:accident": [
"PS-014",
"CM-001",
"CM-002"
],
"oak:porn": [
"CM-001",
"CM-002",
"CM-004"
],
"oak:adhd": [
"BD-004",
"CP-002",
"CP-006"
],
"oak:gambling": [
"CP-012",
"CP-010",
"CM-013"
],
"aspen:blowup": [
"LT-003",
"PS-010",
"PS-022"
],
"aspen:death": [
"CP-007",
"DY-009",
"LT-002"
],
"aspen:sick": [
"PS-026",
"CP-002",
"CP-006"
],
"aspen:accident": [
"CP-002",
"CP-006",
"CP-007"
],
"aspen:stepfamily": [
"LT-020",
"DY-002",
"LT-004"
],
"aspen:deployed": [
"LT-020",
"DY-002",
"LT-004"
],
"aspen:baby": [
"DY-014",
"BD-023",
"LT-020"
],
"aspen:drinking": [
"LT-026",
"CP-012",
"CP-010"
],
"aspen:jail": [
"LT-022",
"LT-020",
"DY-002"
],
"aspen:foster": [
"LT-020",
"DY-002",
"LT-004"
],
"aspen:pet": [
"DY-009",
"DY-015",
"DY-011"
],
"aspen:friends": [
"LT-008",
"CM-011"
],
"aspen:leftout": [
"CM-011"
],
"aspen:grades": [
"PS-015",
"BD-002",
"BD-003"
],
"aspen:adhd": [
"BD-004",
"CP-002",
"CP-006"
],
"aspen:crush": [
"PS-010",
"PS-022",
"CM-004"
],
"aspen:body": [
"PS-015",
"PS-009"
],
"aspen:bedwetting": [
"PS-009",
"PS-015",
"BD-003"
],
"aspen:compare": [
"CM-001",
"CM-002",
"CM-004"
],
"aspen:pictures": [
"PS-015",
"BD-002",
"BD-003"
],
"aspen:porn": [
"LT-026",
"CP-012",
"CP-010"
],
"aspen:vaping": [
"LT-026",
"CP-012",
"CP-010"
],
"aspen:gambling": [
"LT-026",
"CP-012",
"CP-010"
],
"aspen:sleep": [
"PS-015",
"BD-003",
"BD-001"
],
"aspen:looks": [
"CM-001",
"CM-002",
"CM-004"
],
"aspen:eating": [
"PS-015",
"PS-010",
"PS-014"
],
"aspen:wholike": [
"PS-010",
"PS-022",
"CM-004"
],
"aspen:faith": [
"LT-011",
"LT-012",
"LT-019"
],
"aspen:illness": [
"CP-002",
"CP-006",
"CP-008"
],
"aspen:lockdown": [
"CP-007",
"CP-014",
"PS-007"
],
"aspen:news": [
"LT-022",
"PS-022",
"CM-002"
],
"aspen:immigration": [
"LT-022"
],
"aspen:unfair": [
"LT-022",
"SH-009"
],
"aspen:suicide": [
"DY-009",
"DY-015",
"DY-011"
],
"aspen:disaster": [
"CP-007",
"CP-014",
"PS-007"
],
"aspen:war": [
"LT-022",
"CP-007",
"CP-014"
],
"aspen:selfharm": [
"CP-008",
"PS-007",
"CP-002"
],
"aspen:friendhurting": [
"LT-008",
"CM-011"
],
"maple:worry": [
"PS-010",
"PS-014",
"PS-022"
],
"maple:anger": [
"LT-003",
"PS-010",
"PS-014"
],
"maple:meltdown": [
"LT-003",
"LT-002"
],
"maple:sadness": [
"PS-013",
"PS-010",
"PS-014"
],
"maple:bedtime": [
"PS-015",
"BD-001",
"BD-003"
],
"maple:different": [
"LT-003",
"LT-002",
"LT-018"
],
"maple:hurt-disclosure": [
"PS-009",
"CP-007",
"LT-002"
],
"maple:wanting-die": [
"LT-001",
"DY-016",
"PS-007"
],
"maple:body-safety": [
"PS-009"
],
"maple:online-secrets": [
"LT-003",
"LT-002",
"PS-010"
],
"maple:family-death": [
"DY-015",
"DY-013",
"DY-016"
],
"maple:dying": [
"CP-004",
"LT-018",
"DY-016"
],
"maple:pet-death": [
"DY-015",
"DY-016",
"DY-009"
],
"maple:suicide-loss": [
"DY-015",
"DY-016",
"DY-009"
],
"maple:baby-loss": [
"DY-014",
"DY-015",
"DY-016"
],
"maple:grief-days": [
"DY-015",
"DY-013",
"DY-016"
],
"maple:family-illness": [
"LT-004",
"LT-018",
"PS-026"
],
"maple:own-illness": [
"LT-018",
"CP-002",
"CP-006"
],
"maple:family-mental-health": [
"PS-013",
"PS-010",
"PS-014"
],
"maple:addiction": [
"LT-004",
"CP-012",
"CP-010"
],
"maple:dementia": [
"BD-010",
"DY-015",
"DY-016"
],
"maple:disability": [
"LT-004",
"LT-018",
"CP-002"
],
"maple:divorce": [
"LT-004",
"LT-020",
"DY-002"
],
"maple:new-baby": [
"DY-014",
"LT-004",
"BD-023"
],
"maple:blended": [
"LT-004",
"CP-015",
"CP-016"
],
"maple:deployed": [
"LT-004",
"LT-020"
],
"maple:jail": [
"LT-004",
"LT-020"
],
"maple:foster": [
"LT-004",
"LT-020"
],
"maple:money": [
"LT-002",
"DY-015",
"PS-010"
],
"maple:home-loss": [
"LT-004",
"LT-020"
],
"maple:home-conflict": [
"LT-009",
"LT-004",
"PS-015"
],
"maple:unkind": [
"LT-003"
],
"maple:friendship": [
"LT-008",
"CM-011"
],
"maple:school-worry": [
"PS-010",
"PS-014",
"PS-022"
],
"maple:lockdown": [
"PS-022",
"CM-002",
"PS-012"
],
"maple:online-trouble": [
"PS-022",
"CM-002",
"PS-012"
],
"maple:community-tragedy": [
"DY-015",
"CP-007",
"DY-016"
],
"maple:fire": [
"LT-004",
"CP-007",
"CP-014"
],
"maple:crime": [
"CP-007",
"CP-014",
"PS-007"
],
"maple:immigration": [
"LT-004",
"PS-022",
"CM-002"
],
"maple:deported-classmate": [
"LT-008",
"LT-004",
"CM-011"
],
"maple:politics": [
"LT-022"
],
"maple:school-violence": [
"CP-007",
"CP-014",
"PS-007"
],
"maple:protests": [
"LT-022"
],
"maple:prejudice": [
"LT-022"
],
"maple:scary-news": [
"PS-012",
"PS-013",
"PS-028"
],
"maple:war": [
"LT-009",
"CP-007",
"CP-014"
],
"maple:disasters": [
"PS-014",
"PS-010",
"PS-022"
],
"maple:outbreaks": [
"LT-018",
"CP-002",
"CP-006"
],
"maple:self-harm": [
"CP-008",
"PS-007",
"LT-018"
],
"maple:food-worries": [
"PS-015",
"PS-014",
"PS-022"
],
"maple:accident": [
"LT-018",
"CP-002",
"CP-006"
],
"maple:saw-porn": [
"CP-012",
"CP-010",
"CM-013"
],
"maple:attention": [
"LT-018",
"BD-004",
"CP-002"
],
"maple:bedwetting": [
"PS-009",
"PS-015",
"BD-003"
],
"maple:sibling-leaves": [
"LT-004",
"LT-020"
],
"practice:Gratitude and Intention": [
"CM-012",
"LT-053",
"LT-047"
],
"practice:Breath Prayer": [
"BD-002",
"BD-001",
"CM-005"
],
"practice:Sit Spot": [
"CM-014",
"NA-008",
"NA-013"
],
"practice:Prayer": [
"CM-006",
"NA-004",
"NA-005"
],
"practice:Open Quiet": [
"CM-005",
"CM-008",
"CM-009"
],
"practice:Examen": [
"CM-006",
"NA-004",
"NA-005"
],
"practice:Awe Walk": [
"CM-014",
"NA-010",
"LT-024"
],
"practice:Lament": [
"CM-006",
"WR-005",
"TH-056"
],
"practice:Hold Someone in Light": [
"CM-006",
"NA-004",
"NA-005"
],
"practice:Ritual": [
"DY-013",
"CP-009",
"CD-007"
],
"practice:Forgiveness Reflection": [
"DY-001",
"CD-044",
"PM-024"
],
"practice:Wise Company": [
"CM-005",
"CM-008",
"CM-009"
],
"practice:Peaceful Place": [
"CM-005",
"CM-008",
"CM-009"
],
"practice:Always True": [
"CM-005",
"CM-008",
"CM-009"
],
"practice:Write a Blessing": [
"LT-047",
"CM-012",
"CD-007"
],
"practice:Carry a Question": [
"CM-005",
"CM-008",
"CM-009"
],
"practice:Sunrise or Sunset": [
"CM-014",
"NA-008",
"NA-013"
],
"practice:Something Bigger": [
"CM-005",
"CM-008",
"CM-009"
],
"practice:Slow Sacred Reading": [
"CM-005",
"CM-008",
"CM-009"
],
"practice:Journal Often": [
"DY-012",
"CM-008",
"BD-017"
],
"practice:Journal": [
"DY-012",
"CM-008",
"BD-017"
],
"practice:Values Sort": [
"CP-013",
"CP-008",
"CM-019"
],
"practice:Create Stuff": [
"DY-012",
"CM-008",
"BD-017"
],
"practice:Create Something": [
"DY-012",
"CM-008",
"BD-017"
],
"practice:Playing": [
"CM-017",
"CM-021",
"BD-006"
],
"practice:Expressive Writing": [
"DY-012",
"CM-008",
"BD-017"
],
"practice:Purpose Statement": [
"CP-013",
"CP-008",
"CM-019"
],
"practice:Keep Learning": [
"CP-013",
"CP-008",
"CM-019"
],
"practice:Use Your Gifts": [
"CP-013",
"CP-008",
"CM-019"
],
"practice:Make Something to Keep": [
"CP-008",
"DY-001",
"CP-009"
],
"practice:Write Your Story": [
"CP-008",
"DY-001",
"CP-009"
],
"practice:Legacy Letter": [
"CP-008",
"DY-001",
"CP-009"
],
"practice:Stand-For Card": [
"CP-013",
"CP-008",
"CM-019"
],
"practice:Strength Spotting": [
"CM-014",
"BD-005",
"BD-006"
],
"practice:Helper Job": [
"CP-013",
"CP-008",
"CM-019"
],
"practice:Who Counts on Me": [
"CP-013",
"CM-019",
"CM-020"
],
"practice:Values in Action": [
"CP-013",
"CM-019",
"CM-020"
],
"practice:Someone I Admire": [
"CP-013",
"CM-019",
"CM-020"
],
"practice:Meaning Interview": [
"CP-013",
"CM-019",
"CM-020"
],
"practice:Meditation": [
"PS-011",
"CM-012",
"CM-005"
],
"practice:Name It": [
"PS-022",
"CM-004"
],
"practice:Slow Exhale": [
"BD-002",
"BD-001",
"PS-015"
],
"practice:Self-Compassion Break": [
"CM-004",
"CP-018",
"CM-007"
],
"practice:Body Scan": [
"PS-011",
"CM-012",
"PS-009"
],
"practice:Worry Window": [
"PS-012",
"PS-013"
],
"practice:Leaves on a Stream": [
"PS-011",
"CM-012",
"PS-028"
],
"practice:Walking Meditation": [
"CM-014",
"PS-011",
"CM-012"
],
"practice:Breathwork and Stillness": [
"BD-002",
"BD-001",
"PS-011"
],
"practice:Mindfulness": [
"PS-011",
"CM-012",
"CM-005"
],
"practice:Kind Voice Letter": [
"LT-049",
"CM-004",
"DY-012"
],
"practice:Sound and Silence": [
"PS-011",
"CM-012",
"CM-005"
],
"practice:5-4-3-2-1 Grounding": [
"PS-022",
"PS-012",
"PS-013"
],
"practice:Plant Your Feet": [
"PS-022",
"PS-012",
"PS-013"
],
"practice:True or Just Loud": [
"PS-012",
"PS-013",
"PS-022"
],
"practice:Both Can Be True": [
"CM-004"
],
"practice:Talk It Through": [
"CM-004",
"LT-002",
"CP-003"
],
"practice:Calm-Down Toolkit": [
"PS-012",
"PS-013",
"CM-004"
],
"practice:Small Wins": [
"CM-004"
],
"practice:Learn From a Mistake": [
"PS-028",
"PS-011",
"CM-012"
],
"practice:Scroll Break": [
"CP-018",
"CM-007",
"CM-015"
],
"practice:Peaceful Music": [
"CM-004"
],
"practice:One Reach-Out a Day": [
"CD-001",
"CM-011",
"CP-005"
],
"practice:Active Listening": [
"CP-005",
"CP-003",
"CP-011"
],
"practice:Unplugged Time": [
"CP-005",
"CP-009",
"PS-018"
],
"practice:Ask for Help": [
"CP-005",
"CP-009",
"PS-018"
],
"practice:Real Time Together": [
"CP-005",
"CP-009",
"PS-018"
],
"practice:Gratitude Letter": [
"LT-047",
"CM-012",
"LT-053"
],
"practice:Loving-Kindness": [
"CD-012",
"CM-003",
"CM-001"
],
"practice:Show Up": [
"CP-005",
"CP-009",
"PS-018"
],
"practice:Give and Receive": [
"CP-005",
"CP-009",
"PS-018"
],
"practice:Repair a Rupture": [
"DY-001",
"CD-044",
"PM-024"
],
"practice:Friends": [
"CD-001",
"CM-011",
"CP-005"
],
"practice:Tell Them": [
"CP-005",
"CP-009",
"PS-018"
],
"practice:My People Tree": [
"CD-001",
"CM-011",
"CP-005"
],
"practice:Make Room for Someone": [
"CD-001",
"CM-011",
"CP-005"
],
"practice:What Makes a Good Friend": [
"CP-005",
"CP-009",
"PS-018"
],
"practice:Movement": [
"CM-014",
"BD-005",
"BD-006"
],
"practice:Morning Daylight": [
"CM-014",
"NA-002",
"NA-003"
],
"practice:Stretch Break": [
"CP-018",
"CM-007",
"CM-015"
],
"practice:Body Check": [
"PS-009"
],
"practice:Two Hours Outdoors": [
"CM-014",
"NA-002",
"NA-003"
],
"practice:Strength Training": [
"CM-014",
"BD-005",
"BD-006"
],
"practice:Move Every Hour": [
"CM-014",
"BD-005",
"BD-006"
],
"practice:Yoga": [
"CM-014",
"BD-005",
"BD-006"
],
"practice:Move with Someone": [
"CM-014",
"CP-005",
"CP-009"
],
"practice:Thank Your Body": [
"CM-012",
"LT-053",
"PS-009"
],
"practice:Sleep": [
"BD-003",
"BD-001",
"BD-008"
],
"practice:Unplugged Evening": [
"BD-003",
"BD-001",
"BD-008"
],
"practice:Evening Wind Down": [
"BD-003",
"BD-001",
"BD-008"
],
"practice:Micro-Rest": [
"CP-018",
"CM-007",
"CM-015"
],
"practice:Same Wake Time": [
"BD-003",
"BD-001",
"BD-008"
],
"practice:Wind Down": [
"BD-003",
"BD-001",
"BD-008"
],
"practice:Sleep Body Scan": [
"BD-003",
"BD-001",
"BD-008"
],
"practice:Take a Real Break": [
"CP-018",
"CM-007",
"CM-015"
],
"practice:Sabbath Hour": [
"CP-018",
"CM-007",
"CM-015"
],
"practice:Slow Morning": [
"CM-015",
"CP-018",
"CM-007"
],
"practice:Rest Outside": [
"CP-018",
"CM-007",
"CM-015"
],
"practice:Guard Your Rest": [
"CP-018",
"CM-007",
"CM-015"
],
"practice:One Slow Meal": [
"BD-014",
"BD-008",
"CD-024"
],
"practice:Water First": [
"BD-014",
"BD-008",
"CD-024"
],
"practice:Mealtime Blessing": [
"CD-007",
"CD-008",
"CD-009"
],
"practice:Regular Meals": [
"BD-014",
"BD-008",
"CD-024"
],
"practice:Build a Real Plate": [
"BD-014",
"BD-008",
"CD-024"
],
"practice:Cook One Meal": [
"BD-014",
"BD-008",
"CD-024"
],
"practice:Notice How Food Feels": [
"BD-014",
"BD-008",
"CD-024"
],
"practice:Keep Real Food Close": [
"BD-014",
"BD-008",
"CD-024"
],
"practice:Shared Meal": [
"CD-024",
"BD-014",
"BD-008"
],
"practice:A Dish That Means Something": [
"BD-014",
"BD-008",
"DY-013"
],
"practice:Grow or Gather": [
"OD-016",
"BD-014",
"BD-008"
],
"practice:Feed Someone": [
"CD-024",
"BD-014",
"BD-008"
],
"practice:My Body Tree": [
"PS-009"
],
"practice:My Ready Answer": [
"PS-009"
],
"practice:Three Good Things": [
"CM-017",
"CM-012",
"CM-021"
],
"practice:Something to Look Forward To": [
"PS-007",
"PS-012",
"LT-029"
],
"practice:Capture the Moment": [
"CM-017",
"CM-021",
"BD-006"
],
"practice:Joy List": [
"CM-017",
"CM-012",
"CM-021"
],
"practice:Tiny Next Step": [
"PS-007",
"PS-012",
"LT-029"
],
"practice:Hope Map": [
"PS-007",
"PS-012",
"LT-029"
],
"practice:Savoring Walk": [
"BD-006",
"CM-014",
"NA-010"
],
"practice:Pay It Forward": [
"CP-005",
"CP-009",
"PS-018"
],
"practice:Best Possible Self": [
"PS-007",
"PS-012",
"LT-029"
],
"practice:Volunteer": [
"CP-005",
"CP-009",
"PS-018"
],
"practice:Inspire Hope": [
"PS-007",
"PS-012",
"LT-029"
],
"practice:Growth Reflection": [
"PS-007",
"PS-012",
"LT-029"
],
"practice:Tomorrow Wish": [
"PS-007",
"PS-012",
"LT-029"
],
"practice:Share Good News": [
"PS-007",
"LT-029",
"LT-048"
],
"practice:Ask for a Hope Story": [
"LT-048",
"DY-012",
"CM-008"
],
"practice:I Made It Through": [
"PS-007",
"LT-029",
"LT-048"
],
"practice:Clear One Small Space": [
"PS-007",
"LT-029",
"LT-048"
],
"pine:start-hs": [
"LT-013",
"SH-009"
],
"pine:grades-pressure": [
"PS-015",
"CM-001",
"BD-003"
],
"pine:adhd": [
"BD-004"
],
"pine:sports-cut": [
"BD-005",
"BD-006",
"CM-001"
],
"pine:path-after": [
"CM-020",
"SH-013",
"PS-007"
],
"pine:graduation": [
"LT-001",
"SH-013"
],
"pine:friend-changes": [
"CM-011",
"LT-001"
],
"pine:left-out": [
"CM-011",
"LT-001",
"CM-001"
],
"pine:bullying": [
"CM-001",
"SH-009",
"LT-013"
],
"pine:first-relationship": [
"LT-027",
"CM-011"
],
"pine:breakup": [
"CM-001",
"LT-027",
"CM-004"
],
"pine:dating-abuse": [
"PS-009",
"CM-001"
],
"pine:divorce": [
"DY-002",
"LT-001"
],
"pine:stepfamily": [
"DY-002"
],
"pine:moving": [
"CM-011",
"LT-018"
],
"pine:deployed": [
"DY-002",
"LT-001"
],
"pine:family-substance": [
"LT-025",
"LT-026",
"CP-012"
],
"pine:parent-jail": [
"LT-022",
"DY-002"
],
"pine:blowup": [
"PS-010",
"PS-014",
"CP-011"
],
"pine:lying": [
"CP-010",
"PS-014"
],
"pine:parent-death": [
"DY-011",
"DY-012",
"DY-013"
],
"pine:friend-death": [
"DY-011",
"DY-012",
"CP-007"
],
"pine:grandparent-death": [
"DY-013",
"DY-015",
"DY-002"
],
"pine:car-crash": [
"CP-007",
"PS-009",
"LT-029"
],
"pine:loved-one-ill": [
"CP-008",
"DY-002",
"CP-007"
],
"pine:sleep": [
"BD-003",
"BD-001"
],
"pine:body-image": [
"CM-001",
"CM-002",
"PS-015"
],
"pine:eating": [
"PS-015",
"CM-001",
"PS-014"
],
"pine:concussion": [
"BD-005",
"BD-003"
],
"pine:chronic-illness": [
"CP-008",
"LT-029",
"CP-007"
],
"pine:substances": [
"LT-026",
"LT-025",
"CP-010"
],
"pine:anxiety": [
"BD-001",
"PS-015",
"CM-001"
],
"pine:depression": [
"NA-010",
"BD-004",
"PS-010"
],
"pine:selfharm": [
"CM-001",
"CP-008",
"NA-010"
],
"pine:suicide-thoughts": [
"PS-007",
"NA-010",
"CM-001"
],
"pine:counseling": [
"PS-004",
"CP-011",
"PS-014"
],
"pine:porn": [
"CM-001",
"CP-010",
"CM-004"
],
"pine:social-media": [
"BD-003",
"CM-001",
"NA-008"
],
"pine:ai-companions": [
"WR-006",
"CM-011"
],
"pine:gambling": [
"CP-012",
"CP-010",
"CM-013"
],
"pine:sexual-assault": [
"PS-009"
],
"pine:school-threats": [
"CP-014",
"PS-009"
],
"pine:first-job": [
"SH-012",
"CM-020"
],
"pine:faith-doubt": [
"CP-013",
"LT-019"
],
"pine:faith-hurt": [
"PS-025",
"CP-019",
"PM-022"
],
"pine:purpose-service": [
"CM-020",
"PS-007",
"CD-012"
],
"birch:first-year": [
"CM-011",
"CM-020"
],
"birch:not-college": [
"CM-020",
"SH-013",
"LT-023"
],
"birch:changing-plans": [
"SH-013",
"CM-019",
"CM-020"
],
"birch:pressure-burnout": [
"CP-014",
"PS-015",
"CM-007"
],
"birch:adhd": [
"BD-004"
],
"birch:what-now": [
"CM-020",
"PS-007",
"SH-013"
],
"birch:first-job": [
"SH-012",
"CM-020"
],
"birch:job-loss": [
"TH-055",
"CM-019",
"PS-007"
],
"birch:career-change": [
"CM-019",
"CM-020",
"SH-013"
],
"birch:gambling": [
"CP-012",
"CP-010",
"CM-013"
],
"birch:moving-out": [
"CM-021"
],
"birch:roommates": [
"CM-011"
],
"birch:first-apartment": [
"CM-021"
],
"birch:moving-back": [
"CM-001",
"DY-002"
],
"birch:new-city": [
"CM-011",
"CM-021"
],
"birch:friends": [
"CM-011",
"LT-001"
],
"birch:loneliness": [
"CM-011",
"WR-006"
],
"birch:dating": [
"LT-027",
"CM-011"
],
"birch:breakup": [
"CM-001",
"DY-011",
"LT-027"
],
"birch:controlling": [
"PS-009",
"CM-001"
],
"birch:engaged": [
"CP-016",
"CP-015",
"LT-027"
],
"birch:parents-adult": [
"DY-002",
"PS-014"
],
"birch:estrangement": [
"DY-002",
"PS-014"
],
"birch:young-parent": [
"BD-023",
"LT-004",
"PS-015"
],
"birch:after-baby": [
"CM-001",
"PS-012",
"PS-015"
],
"birch:pregnancy-loss": [
"DY-014"
],
"birch:anxiety": [
"BD-001",
"PS-015",
"CM-001"
],
"birch:depression": [
"NA-010",
"BD-004",
"PS-010"
],
"birch:first-signs": [
"PS-028",
"PS-010"
],
"birch:substances": [
"LT-026",
"CM-013",
"CP-010"
],
"birch:eating": [
"PS-015",
"CM-001",
"PS-014"
],
"birch:suicide-thoughts": [
"PS-007",
"NA-010",
"CM-001"
],
"birch:friend-suicide": [
"CP-011",
"PS-007"
],
"birch:selfharm": [
"CM-001",
"CP-008",
"NA-010"
],
"birch:sexual-assault": [
"PS-009"
],
"birch:porn": [
"CM-001",
"CP-010",
"CM-004"
],
"birch:military": [
"PS-007",
"BD-005"
],
"birch:coming-home": [
"PS-009",
"CP-014",
"PS-007"
],
"birch:grief-young": [
"DY-011",
"DY-012",
"LT-024"
],
"birch:faith-own": [
"CP-013",
"PM-022",
"CD-001"
],
"birch:faith-hurt": [
"PS-025",
"CP-019",
"PM-022"
],
"birch:purpose": [
"CM-020",
"PS-007",
"SH-013"
],
"sequoia:retirement": [
"PS-026",
"CM-020",
"CD-040"
],
"sequoia:purpose-again": [
"PS-026",
"CM-020",
"PS-007"
],
"sequoia:volunteering": [
"CM-020",
"PS-026"
],
"sequoia:working-longer": [
"PS-026",
"CM-020"
],
"sequoia:burden": [
"CP-009",
"PS-026",
"CM-001"
],
"sequoia:spouse-death": [
"LT-027",
"DY-011",
"DY-012"
],
"sequoia:friend-death": [
"DY-013",
"PS-026",
"DY-011"
],
"sequoia:child-death": [
"DY-011",
"DY-012"
],
"sequoia:sibling-death": [
"DY-011",
"DY-013"
],
"sequoia:grief-stuck": [
"DY-012",
"DY-011",
"CM-004"
],
"sequoia:holidays-alone": [
"DY-013",
"DY-012"
],
"sequoia:pet-death": [
"DY-011",
"DY-013",
"NA-002"
],
"sequoia:new-diagnosis": [
"CP-008",
"PS-007"
],
"sequoia:pain": [
"BD-001",
"BD-007",
"CP-008"
],
"sequoia:falls": [
"BD-007"
],
"sequoia:driving": [
"PS-026"
],
"sequoia:hospital": [
"CP-008",
"BD-001"
],
"sequoia:memory-worry": [
"BD-010"
],
"sequoia:dementia": [
"BD-010",
"CP-014",
"DY-002"
],
"sequoia:depression": [
"NA-010",
"PS-026",
"BD-004"
],
"sequoia:anxiety": [
"BD-001",
"PS-015",
"CM-001"
],
"sequoia:old-memories": [
"PS-009",
"PS-026",
"PS-014"
],
"sequoia:moving-home": [
"PS-026",
"CD-040"
],
"sequoia:downsizing": [
"PS-026"
],
"sequoia:care-move": [
"PS-026",
"CP-009"
],
"sequoia:affairs": [
"DY-001",
"DY-002"
],
"sequoia:spouse-caregiving": [
"CP-014",
"DY-002",
"LT-027"
],
"sequoia:grandparenting": [
"CP-009",
"LT-004"
],
"sequoia:raising-grandkids": [
"CP-009",
"CP-014"
],
"sequoia:estrangement": [
"DY-002",
"PS-014"
],
"sequoia:worry-adult-children": [
"LT-025",
"CM-004"
],
"sequoia:kids-deciding": [
"PS-026",
"DY-002"
],
"sequoia:new-love": [
"LT-027"
],
"sequoia:gray-divorce": [
"DY-002",
"CM-001"
],
"sequoia:loneliness": [
"CM-011",
"WR-006",
"NA-010"
],
"sequoia:friendship": [
"CM-011",
"WR-006"
],
"sequoia:veterans": [
"PS-007",
"CP-014",
"PS-009"
],
"sequoia:invisible": [
"PS-026",
"CP-009"
],
"sequoia:faith-questions": [
"CP-013",
"CD-025",
"PS-008"
],
"sequoia:facing-death": [
"DY-001",
"DY-002",
"DY-004"
],
"sequoia:regrets": [
"DY-002",
"CM-001",
"CM-004"
],
"sequoia:legacy": [
"CP-009",
"DY-001",
"PS-026"
]
};
  var TITLES = {
"maple:worry": "Worry That Won't Let Go",
"maple:anger": "Anger and Big Outbursts",
"maple:meltdown": "In the Middle of a Meltdown",
"maple:sadness": "Sadness That Lingers",
"maple:bedtime": "Bedtime Fears and Nightmares",
"maple:different": "Feeling Different",
"maple:hurt-disclosure": "When a Child Tells You Someone Hurt Them",
"maple:wanting-die": "When a Child Talks About Wanting to Die",
"maple:body-safety": "Teaching Body Safety",
"maple:online-secrets": "When Someone Online Asks for Secrets",
"maple:family-death": "A Family Member Died",
"maple:dying": "Someone They Love Is Dying",
"maple:pet-death": "A Pet Died",
"maple:suicide-loss": "Someone Died by Suicide",
"maple:baby-loss": "Losing a Baby in the Family",
"maple:grief-days": "Holidays and Anniversaries After a Loss",
"maple:family-illness": "Serious Illness in the Family",
"maple:own-illness": "Their Own Illness or Hospital Stay",
"maple:family-mental-health": "A Family Member's Mental Health Struggle",
"maple:addiction": "When a Family Member Drinks or Uses",
"maple:dementia": "A Grandparent with Dementia",
"maple:disability": "Disability in the Family",
"maple:divorce": "Divorce or Separation",
"maple:new-baby": "A New Baby",
"maple:blended": "A New Stepparent or Blended Family",
"maple:deployed": "A Parent Deployed or Away for Work",
"maple:jail": "A Parent in Jail or Prison",
"maple:foster": "Foster Care or Adoption",
"maple:money": "Money Worries or a Job Loss",
"maple:home-loss": "Losing a Home",
"maple:home-conflict": "Arguing and Tension at Home",
"maple:unkind": "When Your Child Is the One Being Unkind",
"maple:friendship": "Friendship Troubles",
"maple:school-worry": "School and Test Worries",
"maple:lockdown": "Lockdown Drills",
"maple:online-trouble": "Trouble Online",
"maple:community-tragedy": "A Tragedy in the Community",
"maple:fire": "A House Fire",
"maple:crime": "Crime in the Neighborhood",
"maple:immigration": "Immigration Raids and Fear of Family Separation",
"maple:deported-classmate": "When a Classmate's Family Is Deported",
"maple:politics": "Elections and Political Disagreement",
"maple:school-violence": "School Shootings in the News",
"maple:protests": "Protests and Unrest",
"maple:prejudice": "When a Child Faces or Sees Prejudice",
"maple:scary-news": "Scary News in General",
"maple:war": "War and Conflict",
"maple:disasters": "Natural Disasters and Climate Worries",
"maple:outbreaks": "Illness Outbreaks",
"maple:self-harm": "Self-Harm: When a Child Hurts Themselves",
"maple:food-worries": "Worries About Food and Eating",
"maple:accident": "A Car Accident or Sudden Injury",
"maple:saw-porn": "When a Child Sees Pornography",
"maple:attention": "Attention and Learning Differences",
"maple:bedwetting": "Bedwetting",
"maple:sibling-leaves": "An Older Sibling Leaves Home",
"aspen:blowup": "In the Middle of a Blowup",
"aspen:death": "When Someone Dies",
"aspen:sick": "A Parent or Grandparent Is Very Sick",
"aspen:accident": "A Car Accident or Sudden Injury",
"aspen:stepfamily": "A New Stepfamily",
"aspen:deployed": "A Parent Is Deployed or Far Away",
"aspen:baby": "A New Baby or Sibling",
"aspen:drinking": "Someone at Home Drinks or Uses Too Much",
"aspen:jail": "A Parent in Jail",
"aspen:foster": "Foster Care or Adoption",
"aspen:pet": "A Pet Dies",
"aspen:friends": "Friendship Breakups and Drama",
"aspen:leftout": "Being Left Out",
"aspen:grades": "Grades and Pressure",
"aspen:adhd": "ADHD and Learning Differences",
"aspen:crush": "A First Crush",
"aspen:body": "A Changing Body",
"aspen:bedwetting": "Bedwetting",
"aspen:compare": "Comparing Yourself to Others",
"aspen:pictures": "Online Pressure and Pictures",
"aspen:porn": "Pornography",
"aspen:vaping": "Vaping, Nicotine Pouches, and Being Offered Things",
"aspen:gambling": "Gambling, Betting, and Loot Boxes",
"aspen:sleep": "Sleep, Screens, and Gaming",
"aspen:looks": "Not Liking How You Look",
"aspen:eating": "Eating, Food, and Weight Worries",
"aspen:wholike": "Crushes, Feelings, and Who You Like",
"aspen:faith": "Big Questions About Faith",
"aspen:illness": "Living with an Illness or Disability",
"aspen:lockdown": "Lockdowns and School Violence",
"aspen:news": "Scary News and Politics",
"aspen:immigration": "Immigration Raids",
"aspen:unfair": "Being Treated Unfairly",
"aspen:suicide": "A Death by Suicide in the Community",
"aspen:disaster": "Disasters and Storms",
"aspen:war": "War in the News",
"aspen:selfharm": "Self-Harm and Cutting",
"aspen:friendhurting": "When a Friend Is Hurting",
"oak:anxiety": "Anxiety That Won't Settle",
"oak:sadness": "Sadness That Lingers",
"oak:loneliness": "Loneliness",
"oak:burnout": "Burnout",
"oak:anger": "Anger That Runs Hot",
"oak:shame": "Shame and Guilt",
"oak:lost": "Feeling Lost or Without Purpose",
"oak:suicidal-self": "When You're Thinking About Suicide",
"oak:suicidal-other": "When Someone Else Is Thinking About Suicide",
"oak:escalating": "When Someone Is Escalating",
"oak:domestic-violence": "When Home Isn't Safe",
"oak:past-abuse": "Living with Past Abuse",
"oak:spouse-death": "Your Spouse or Partner Died",
"oak:parent-death": "Your Parent Died",
"oak:child-death": "Your Child Died",
"oak:pregnancy-loss": "Pregnancy or Infant Loss",
"oak:suicide-loss": "After a Suicide Loss",
"oak:dying-loved": "Someone You Love Is Dying",
"oak:ambiguous-loss": "Ambiguous Loss",
"oak:grief-days": "Holidays and Anniversaries After a Loss",
"oak:pet-death": "Your Pet Died",
"oak:diagnosis": "A Hard Diagnosis",
"oak:chronic": "Chronic Illness or Pain",
"oak:own-death": "Facing Your Own Death",
"oak:eol-plan": "Making an End-of-Life Plan",
"oak:bedside": "Sitting with Someone Who Is Dying",
"oak:after-death": "The First Days After a Death",
"oak:addiction": "Addiction and Recovery",
"oak:caregiving": "Caring for Someone Who Is Ill",
"oak:dementia-care": "Caring for Someone with Dementia",
"oak:divorce": "Divorce or a Breakup",
"oak:marriage-strain": "When Your Marriage Is Struggling",
"oak:betrayal": "Betrayal",
"oak:infertility": "Infertility",
"oak:estrangement": "Estrangement",
"oak:aging-parents": "Aging Parents",
"oak:empty-nest": "Empty Nest and Big Life Transitions",
"oak:struggling-child": "Parenting a Struggling Child",
"oak:job-loss": "Losing Your Job",
"oak:retirement": "Retirement",
"oak:career-change": "A Career Change",
"oak:faith-crisis": "A Crisis of Faith",
"oak:leaving-faith": "Changing or Leaving a Faith",
"oak:spiritual-dryness": "When the Sacred Feels Far Away",
"oak:moral-injury": "Moral Injury",
"oak:forgiveness": "Forgiving Someone, or Yourself",
"oak:church-hurt": "When Faith Communities Have Hurt You",
"oak:political-division": "Political Division in Families",
"oak:immigration": "Living with Immigration Fear",
"oak:community-violence": "Violence in Your Community",
"oak:disaster": "After a Disaster",
"oak:news-overwhelm": "Overwhelmed by the News",
"oak:prejudice": "Facing Prejudice",
"oak:trauma": "After Something Traumatic",
"oak:disability": "Living with a New Disability",
"oak:assault": "After a Sexual Assault",
"oak:newparent": "Becoming a Parent",
"oak:incarceration": "When Someone You Love Is Incarcerated",
"oak:moving": "Moving to a New Place",
"oak:military": "Coming Home From Military Service",
"oak:self-harm": "Self-Harm",
"oak:eating": "Eating Disorders",
"oak:accident": "After a Car Accident or Sudden Injury",
"oak:porn": "Pornography That’s Hard to Stop",
"oak:adhd": "ADHD as an Adult, or a Late Diagnosis",
"oak:gambling": "Gambling That’s Out of Control",
"willow:miracle": "We're hoping for a miracle.",
"willow:punish": "Is God punishing me?\" \"Why won't God heal me?",
"willow:comeback": "I've fallen away.\" \"Can I come back?",
"willow:afraid": "I'm afraid of hell.\" \"What if there's nothing?",
"willow:forgive": "I can't forgive them.\" \"They won't forgive me.",
"willow:burden": "I'm a burden.",
"willow:end": "I wish it would end.\" \"I'm ready.",
"willow:notready": "I'm not ready.",
"willow:estranged": "Estranged family at the end",
"willow:conflict": "Family conflict at the bedside",
"willow:parent": "I wasn't a good parent.",
"willow:signs": "What dying looks like",
"willow:starving": "Are they starving?",
"willow:hear": "Can they hear me?",
"willow:visions": "They're seeing people who've died.",
"willow:hanging": "Why are they hanging on?",
"willow:rally": "The rally",
"willow:kids": "Talking with children",
"willow:notthere": "I wasn't there when they died.",
"willow:firsthour": "The first hour after death",
"willow:official": "Making it official in Minnesota",
"willow:relief": "Is it okay that I feel relieved?",
"practice:Gratitude and Intention": "Gratitude and Intention",
"practice:Breath Prayer": "Breath Prayer",
"practice:Sit Spot": "Sit Spot",
"practice:Prayer": "Prayer",
"practice:Open Quiet": "Open Quiet",
"practice:Examen": "Examen",
"practice:Awe Walk": "Awe Walk",
"practice:Lament": "Lament",
"practice:Hold Someone in Light": "Hold Someone in Light",
"practice:Ritual": "Ritual",
"practice:Forgiveness Reflection": "Forgiveness Reflection",
"practice:Wise Company": "Wise Company",
"practice:Peaceful Place": "Peaceful Place",
"practice:Always True": "Always True",
"practice:Write a Blessing": "Write a Blessing",
"practice:Carry a Question": "Carry a Question",
"practice:Sunrise or Sunset": "Sunrise or Sunset",
"practice:Something Bigger": "Something Bigger",
"practice:Slow Sacred Reading": "Slow Sacred Reading",
"practice:Journal Often": "Journal Often",
"practice:Journal": "Journal",
"practice:Values Sort": "Values Sort",
"practice:Create Stuff": "Create Stuff",
"practice:Create Something": "Create Something",
"practice:Playing": "Playing",
"practice:Expressive Writing": "Expressive Writing",
"practice:Purpose Statement": "Purpose Statement",
"practice:Keep Learning": "Keep Learning",
"practice:Use Your Gifts": "Use Your Gifts",
"practice:Make Something to Keep": "Make Something to Keep",
"practice:Write Your Story": "Write Your Story",
"practice:Legacy Letter": "Legacy Letter",
"practice:Stand-For Card": "Stand-For Card",
"practice:Strength Spotting": "Strength Spotting",
"practice:Helper Job": "Helper Job",
"practice:Who Counts on Me": "Who Counts on Me",
"practice:Values in Action": "Values in Action",
"practice:Someone I Admire": "Someone I Admire",
"practice:Meaning Interview": "Meaning Interview",
"practice:Meditation": "Meditation",
"practice:Name It": "Name It",
"practice:Slow Exhale": "Slow Exhale",
"practice:Self-Compassion Break": "Self-Compassion Break",
"practice:Body Scan": "Body Scan",
"practice:Worry Window": "Worry Window",
"practice:Leaves on a Stream": "Leaves on a Stream",
"practice:Walking Meditation": "Walking Meditation",
"practice:Breathwork and Stillness": "Breathwork and Stillness",
"practice:Mindfulness": "Mindfulness",
"practice:Kind Voice Letter": "Kind Voice Letter",
"practice:Sound and Silence": "Sound and Silence",
"practice:5-4-3-2-1 Grounding": "5-4-3-2-1 Grounding",
"practice:Plant Your Feet": "Plant Your Feet",
"practice:True or Just Loud": "True or Just Loud",
"practice:Both Can Be True": "Both Can Be True",
"practice:Talk It Through": "Talk It Through",
"practice:Calm-Down Toolkit": "Calm-Down Toolkit",
"practice:Small Wins": "Small Wins",
"practice:Learn From a Mistake": "Learn From a Mistake",
"practice:Scroll Break": "Scroll Break",
"practice:Peaceful Music": "Peaceful Music",
"practice:One Reach-Out a Day": "One Reach-Out a Day",
"practice:Active Listening": "Active Listening",
"practice:Unplugged Time": "Unplugged Time",
"practice:Ask for Help": "Ask for Help",
"practice:Real Time Together": "Real Time Together",
"practice:Gratitude Letter": "Gratitude Letter",
"practice:Loving-Kindness": "Loving-Kindness",
"practice:Show Up": "Show Up",
"practice:Give and Receive": "Give and Receive",
"practice:Repair a Rupture": "Repair a Rupture",
"practice:Friends": "Friends",
"practice:Tell Them": "Tell Them",
"practice:My People Tree": "My People Tree",
"practice:Make Room for Someone": "Make Room for Someone",
"practice:What Makes a Good Friend": "What Makes a Good Friend",
"practice:Movement": "Movement",
"practice:Morning Daylight": "Morning Daylight",
"practice:Stretch Break": "Stretch Break",
"practice:Body Check": "Body Check",
"practice:Two Hours Outdoors": "Two Hours Outdoors",
"practice:Strength Training": "Strength Training",
"practice:Move Every Hour": "Move Every Hour",
"practice:Yoga": "Yoga",
"practice:Move with Someone": "Move with Someone",
"practice:Thank Your Body": "Thank Your Body",
"practice:Sleep": "Sleep",
"practice:Unplugged Evening": "Unplugged Evening",
"practice:Evening Wind Down": "Evening Wind Down",
"practice:Micro-Rest": "Micro-Rest",
"practice:Same Wake Time": "Same Wake Time",
"practice:Wind Down": "Wind Down",
"practice:Sleep Body Scan": "Sleep Body Scan",
"practice:Take a Real Break": "Take a Real Break",
"practice:Sabbath Hour": "Sabbath Hour",
"practice:Slow Morning": "Slow Morning",
"practice:Rest Outside": "Rest Outside",
"practice:Guard Your Rest": "Guard Your Rest",
"practice:One Slow Meal": "One Slow Meal",
"practice:Water First": "Water First",
"practice:Mealtime Blessing": "Mealtime Blessing",
"practice:Regular Meals": "Regular Meals",
"practice:Build a Real Plate": "Build a Real Plate",
"practice:Cook One Meal": "Cook One Meal",
"practice:Notice How Food Feels": "Notice How Food Feels",
"practice:Keep Real Food Close": "Keep Real Food Close",
"practice:Shared Meal": "Shared Meal",
"practice:A Dish That Means Something": "A Dish That Means Something",
"practice:Grow or Gather": "Grow or Gather",
"practice:Feed Someone": "Feed Someone",
"practice:My Body Tree": "My Body Tree",
"practice:My Ready Answer": "My Ready Answer",
"practice:Three Good Things": "Three Good Things",
"practice:Something to Look Forward To": "Something to Look Forward To",
"practice:Capture the Moment": "Capture the Moment",
"practice:Joy List": "Joy List",
"practice:Tiny Next Step": "Tiny Next Step",
"practice:Hope Map": "Hope Map",
"practice:Savoring Walk": "Savoring Walk",
"practice:Pay It Forward": "Pay It Forward",
"practice:Best Possible Self": "Best Possible Self",
"practice:Volunteer": "Volunteer",
"practice:Inspire Hope": "Inspire Hope",
"practice:Growth Reflection": "Growth Reflection",
"practice:Tomorrow Wish": "Tomorrow Wish",
"practice:Share Good News": "Share Good News",
"practice:Ask for a Hope Story": "Ask for a Hope Story",
"practice:I Made It Through": "I Made It Through",
"practice:Clear One Small Space": "Clear One Small Space",
"pine:start-hs": "Starting High School",
"pine:grades-pressure": "Grades, Pressure, and Perfectionism",
"pine:adhd": "ADHD and Learning Differences",
"pine:sports-cut": "Sports: Getting Cut, Injury, and Burnout",
"pine:path-after": "Choosing a Path After High School",
"pine:graduation": "Graduation, College, and Leaving Home",
"pine:friend-changes": "Friendship Changes and Losing a Friend Group",
"pine:left-out": "Feeling Lonely or Left Out",
"pine:bullying": "Bullying, in Person and Online",
"pine:first-relationship": "First Relationships and What Healthy Looks Like",
"pine:breakup": "Breakups",
"pine:dating-abuse": "Dating Abuse and Controlling Partners",
"pine:divorce": "Parents' Divorce or Separation",
"pine:stepfamily": "A New Stepfamily",
"pine:moving": "Moving or Changing Schools",
"pine:deployed": "A Parent Deployed, and Military Family Life",
"pine:family-substance": "A Family Member's Drinking or Drug Use",
"pine:parent-jail": "A Parent in Jail or Prison",
"pine:blowup": "In the Middle of a Blowup",
"pine:lying": "Lying, Sneaking Out, and Stealing",
"pine:parent-death": "When a Parent or Sibling Dies",
"pine:friend-death": "When a Friend or Classmate Dies",
"pine:grandparent-death": "When a Grandparent Dies",
"pine:car-crash": "Car Crashes and New Drivers",
"pine:loved-one-ill": "When Someone You Love Is Seriously Ill",
"pine:sleep": "Sleep and the Teen Body Clock",
"pine:body-image": "Body Image and Comparison",
"pine:eating": "Eating Disorders",
"pine:concussion": "Concussion and Sports Injuries",
"pine:chronic-illness": "Living with a Chronic Illness or Disability",
"pine:substances": "Vaping, Drinking, and Drugs",
"pine:anxiety": "Anxiety and Panic",
"pine:depression": "Depression and Feeling Numb",
"pine:selfharm": "Self-Harm",
"pine:suicide-thoughts": "Thoughts of Suicide, and Making a Safety Plan",
"pine:counseling": "Getting Counseling, and Your Rights at 16 in Minnesota",
"pine:porn": "Pornography",
"pine:social-media": "Social Media, Comparison, and Phone Balance",
"pine:ai-companions": "AI Chatbots and Companions",
"pine:gambling": "Gambling and Sports Betting",
"pine:sexual-assault": "Sexual Assault and Unwanted Touching",
"pine:school-threats": "School Threats, Lockdowns, and Scary News",
"pine:first-job": "A First Job, and Balancing Work with School",
"pine:faith-doubt": "Faith Questions and Doubt",
"pine:faith-hurt": "Hurt by a Faith Community",
"pine:purpose-service": "Finding Purpose, and Serving Others",
"birch:first-year": "College: The First Year",
"birch:not-college": "Not College, or Not Yet: Work, Trades, and Apprenticeships",
"birch:changing-plans": "Changing Plans: Stopping Out, Switching Majors, Starting Over",
"birch:pressure-burnout": "Pressure, Grades, and Burnout",
"birch:adhd": "ADHD and Learning Differences on Your Own",
"birch:what-now": "After Graduation: The “What Now?” Season",
"birch:first-job": "A First Full-Time Job",
"birch:job-loss": "Losing a Job, or Not Finding One",
"birch:career-change": "Changing Careers Early",
"birch:gambling": "Gambling and Sports Betting",
"birch:moving-out": "Moving Out for the First Time",
"birch:roommates": "Roommates",
"birch:first-apartment": "A First Apartment: Leases, Bills, and Repairs",
"birch:moving-back": "Moving Back Home",
"birch:new-city": "Moving to a New City",
"birch:friends": "Making Friends After School",
"birch:loneliness": "Loneliness",
"birch:dating": "Dating and Finding Someone",
"birch:breakup": "Breakups",
"birch:controlling": "Controlling or Abusive Relationships",
"birch:engaged": "Engaged or Newly Married",
"birch:parents-adult": "You and Your Parents, as Adults",
"birch:estrangement": "Hard Family Ties and Estrangement",
"birch:young-parent": "Becoming a Parent Young",
"birch:after-baby": "After the Baby: Depression and Anxiety for Moms and Dads",
"birch:pregnancy-loss": "Pregnancy or Infant Loss",
"birch:anxiety": "Anxiety and Panic",
"birch:depression": "Depression and Feeling Stuck",
"birch:first-signs": "First Signs of a Serious Mental Illness",
"birch:substances": "Drinking and Other Drugs",
"birch:eating": "Eating Disorders",
"birch:suicide-thoughts": "Thoughts of Suicide, and a Safety Plan",
"birch:friend-suicide": "When a Friend Is Thinking About Suicide",
"birch:selfharm": "Self-Harm",
"birch:sexual-assault": "After a Sexual Assault",
"birch:porn": "Pornography That's Hard to Stop",
"birch:military": "Joining the Military, and Military Life",
"birch:coming-home": "Coming Home From Service",
"birch:grief-young": "Grief When You're Young: A Parent, a Friend, or a Peer Dies",
"birch:faith-own": "Faith on Your Own: Questions, Doubt, and Finding a Community",
"birch:faith-hurt": "Hurt by a Faith Community",
"birch:purpose": "Finding Purpose and Calling",
"sequoia:retirement": "Retirement: Who Am I Now?",
"sequoia:purpose-again": "Finding Purpose Again",
"sequoia:volunteering": "Volunteering and Serving",
"sequoia:working-longer": "Working Longer, or Going Back to Work",
"sequoia:burden": "Feeling Like a Burden",
"sequoia:spouse-death": "Losing a Spouse or Partner",
"sequoia:friend-death": "Outliving Your Friends",
"sequoia:child-death": "Losing an Adult Child",
"sequoia:sibling-death": "Losing a Sibling",
"sequoia:grief-stuck": "When Grief Won't Ease",
"sequoia:holidays-alone": "Holidays and Anniversaries Alone",
"sequoia:pet-death": "Losing a Pet",
"sequoia:new-diagnosis": "A New Diagnosis",
"sequoia:pain": "Living with Pain",
"sequoia:falls": "After a Fall",
"sequoia:driving": "Giving Up Driving",
"sequoia:hospital": "Surgery, Recovery, or a Hospital Stay",
"sequoia:memory-worry": "Worried About Your Memory",
"sequoia:dementia": "A Dementia Diagnosis",
"sequoia:depression": "Depression in Later Life",
"sequoia:anxiety": "Worry and Anxiety",
"sequoia:old-memories": "When Old Memories Return",
"sequoia:moving-home": "Moving From the Family Home",
"sequoia:downsizing": "Downsizing and Letting Go of Things",
"sequoia:care-move": "Moving to Assisted Living or a Nursing Home",
"sequoia:affairs": "Getting Your Affairs in Order",
"sequoia:spouse-caregiving": "Caring for a Spouse or Partner",
"sequoia:grandparenting": "Grandparenting",
"sequoia:raising-grandkids": "Raising Grandchildren",
"sequoia:estrangement": "Estrangement From an Adult Child",
"sequoia:worry-adult-children": "Worry About Adult Children",
"sequoia:kids-deciding": "When Your Children Start Deciding for You",
"sequoia:new-love": "New Love Late in Life",
"sequoia:gray-divorce": "Divorce Late in Life",
"sequoia:loneliness": "Loneliness and Living Alone",
"sequoia:friendship": "Friendship in Later Life",
"sequoia:veterans": "Growing Older as a Veteran",
"sequoia:invisible": "Feeling Invisible or Written Off Because of Age",
"sequoia:faith-questions": "Faith Questions Late in Life",
"sequoia:facing-death": "Facing Death and Sharing Your Wishes",
"sequoia:regrets": "Making Peace with Regrets",
"sequoia:legacy": "Leaving a Legacy"
};
/* BLD787 used start */
  // USED (GWG BLD 787, generated from patches/bld787/source/placements.json by gl/site.py): for each shelf book, the public
  // pieces drawn from it: [type, app, id, title]. Types: learn (/<app>/#learn=<id>), page (/<app>/#page=<id>), practice
  // (/grove/#library=<Name>), legacy (Sequoia's Legacy Book), reading (Willow's #reading=<id>, off since BLD 1198). Sealed pieces stay off.
  var USED = {"DY-001": [["learn", "willow", "wl-h-growing", "Growing to the Very End"], ["legacy", "sequoia", "finished", "A Life Well Finished"]], "DY-011": [["learn", "oak", "ok-sh-grief-love", "Grief Is Love We Carry"], ["learn", "oak", "ok-st-grief-minutes", "Five Minutes with Your Grief"], ["practice", "practice", "Five Minutes with Your Grief", "Five Minutes with Your Grief"]], "DY-014": [["page", "oak", "ok-pg-baby-memories", "Making Memories with Your Baby"]], "DY-015": [["learn", "maple", "mp-st-memory-box", "A Memory Box for Someone We Miss"], ["practice", "practice", "Memory Box", "Memory Box"], ["learn", "grove", "gr-r-memorybox", "Building a Memory Box Together"]], "CP-009": [["learn", "oak", "ok-st-blessing", "Noticing the Blessing"], ["practice", "practice", "Noticing the Blessing", "Noticing the Blessing"]], "CP-010": [["learn", "oak", "ok-s-healthy-change", "Supporting Someone Toward a Healthy Change"]], "CP-012": [["learn", "oak", "ok-st-recovery", "A Daily Recovery Rhythm"], ["practice", "practice", "A Daily Recovery Rhythm", "A Daily Recovery Rhythm"]], "PS-007": [["learn", "oak", "ok-sh-meaning", "Three Paths to Meaning"], ["learn", "pine", "pn-st-why", "Find Your Why for Today"], ["practice", "practice", "Find Your Why for Today", "Find Your Why for Today"], ["learn", "sequoia", "sq-st-asking", "What Life Is Asking of Me Now"], ["practice", "practice", "What Life Is Asking of Me Now", "What Life Is Asking of Me Now"]], "PS-009": [["learn", "oak", "ok-sh-body-safe", "Your Body Can Feel Safe Again"], ["learn", "birch", "br-st-rhythm", "Steady Rhythm Reset"], ["practice", "practice", "Steady Rhythm Reset", "Steady Rhythm Reset"]], "CM-004": [["learn", "oak", "ok-st-rain", "RAIN for Hard Feelings"], ["practice", "practice", "RAIN for Hard Feelings", "RAIN for Hard Feelings"], ["learn", "pine", "pn-st-rain", "RAIN for Teens"]], "CM-012": [["learn", "oak", "ok-st-good", "Taking in the Good"], ["practice", "practice", "Taking in the Good", "Taking in the Good"], ["learn", "maple", "mp-st-soak", "Soak Up the Good"], ["learn", "pine", "pn-sh-brain", "Your Brain Grows Toward What You Practice"]], "CM-019": [["learn", "oak", "ok-sh-creating", "From Reacting to Creating"], ["learn", "birch", "br-st-creator", "The Creator Question"], ["practice", "practice", "The Creator Question", "The Creator Question"]], "CM-020": [["learn", "birch", "br-st-rise", "Your Reason to Rise"], ["practice", "practice", "Your Reason to Rise", "Your Reason to Rise"], ["learn", "sequoia", "sq-sh-purpose", "Purpose at Every Age"]], "NA-001": [["learn", "maple", "mp-sh-trees", "Trees Help Each Other"], ["learn", "grove", "gr-sh-forest", "Our Family Is a Forest"], ["learn", "oak", "ok-sh-rooted", "Rooted Together"]], "NA-006": [["learn", "oak", "ok-st-forest", "Forest Bathing Walk"], ["practice", "practice", "Forest Bathing Walk", "Forest Bathing Walk"], ["learn", "aspen", "as-r-woods", "Five Senses in the Woods"], ["practice", "practice", "Five Senses in the Woods", "Five Senses in the Woods"], ["page", "sequoia", "sq-pg-trees", "Why Time Among Trees Helps"]], "NA-010": [["learn", "oak", "ok-st-walk-through", "Walk It Through"], ["practice", "practice", "Walk It Through", "Walk It Through"], ["learn", "birch", "br-st-walk-out", "Walk It Out After a Hard Day"], ["practice", "practice", "Walk It Out After a Hard Day", "Walk It Out After a Hard Day"]], "BD-004": [["learn", "pine", "pn-sh-move", "Move for Your Mood"], ["learn", "birch", "br-st-mood-walk", "A Ten Minute Mood Walk"], ["practice", "practice", "A Ten Minute Mood Walk", "A Ten Minute Mood Walk"], ["learn", "sequoia", "sq-sh-moving", "Moving Keeps the Mind Strong"]], "PS-026": [["learn", "sequoia", "sq-sh-wiser", "Growing Older, Growing Wiser"], ["learn", "sequoia", "sq-st-elder", "Meeting the Elder Within"], ["practice", "practice", "Meeting the Elder Within", "Meeting the Elder Within"]], "LT-002": [["learn", "maple", "mp-sh-rabbit", "Be Like the Rabbit"], ["learn", "grove", "gr-r-listening", "Listening Round"]], "LT-018": [["learn", "aspen", "as-sh-garden", "A Garden That Helps Us Heal"], ["page", "grove", "gr-pg-secret-garden", "Reading The Secret Garden Together"]], "CD-006": [["learn", "willow", "wl-f-well", "All Shall Be Well"], ["reading", "willow", "julian-well", "All Shall Be Well"]], "WR-006": [["learn", "oak", "ok-sh-meeting", "Truly Meeting Someone"]]};
  /* BLD787 used end *//* BLD995 used start */
  // GWG BLD 995 Round 2: the new pieces drawn from shelf books (generated by patches/bld995/r2/build/gen995.py).
  (function () { var U = {"PS-014": [["learn", "maple", "mp-r-feelings", "Big Feelings, Named and Tamed"], ["learn", "birch", "br-st-angry-part", "Getting to Know the Angry Part"], ["learn", "oak", "ok-st-angry-part", "Getting to Know the Angry Part"], ["learn", "pine", "pn-st-angry-part", "Getting to Know the Angry Part"], ["practice", "practice", "Name the Feeling Helper", "Name the Feeling Helper"], ["practice", "practice", "Getting to Know the Angry Part", "Getting to Know the Angry Part"]], "CM-001": [["learn", "maple", "mp-r-oops", "When I Make a Mistake"], ["learn", "birch", "br-g-own-pace-you", "Your Own Pace"], ["practice", "practice", "Oops, I Am Learning", "Oops, I Am Learning"], ["practice", "practice", "Your Own Pace", "Your Own Pace"]], "DY-002": [["learn", "maple", "mp-r-sorry", "Saying Sorry and Making It Right"], ["practice", "practice", "Sorry and Make It Right", "Sorry and Make It Right"]], "CM-011": [["learn", "aspen", "as-st-kind", "Three Kind Acts a Week"], ["learn", "grove", "gr-r-kindweeks", "Three Kind Acts a Week, as a Class"], ["practice", "practice", "Three Kind Acts a Week", "Three Kind Acts a Week"]], "PS-010": [["learn", "aspen", "as-st-kind", "Three Kind Acts a Week"], ["learn", "pine", "pn-st-attention", "Train Your Attention"], ["learn", "birch", "br-st-attention", "Train Your Attention"], ["practice", "practice", "Three Kind Acts a Week", "Three Kind Acts a Week"], ["practice", "practice", "Train Your Attention", "Train Your Attention"]], "CM-002": [["learn", "birch", "br-r-cool", "Cool the Fire"], ["practice", "practice", "Cool the Fire", "Cool the Fire"]], "BD-003": [["learn", "birch", "br-r-cool", "Cool the Fire"], ["learn", "birch", "br-st-sleep", "Two Weeks to Steadier Sleep"], ["learn", "oak", "ok-st-sleep", "Two Weeks to Steadier Sleep"], ["learn", "sequoia", "sq-st-sleep", "Two Weeks to Steadier Sleep"], ["practice", "practice", "Cool the Fire", "Cool the Fire"], ["practice", "practice", "Two Weeks to Steadier Sleep", "Two Weeks to Steadier Sleep"]], "BD-001": [["learn", "birch", "br-st-sleep", "Two Weeks to Steadier Sleep"], ["learn", "oak", "ok-st-sleep", "Two Weeks to Steadier Sleep"], ["learn", "sequoia", "sq-st-sleep", "Two Weeks to Steadier Sleep"], ["practice", "practice", "Two Weeks to Steadier Sleep", "Two Weeks to Steadier Sleep"]], "CM-021": [["learn", "grove", "gr-r-cozy", "A Cozy Unplugged Family Evening"], ["learn", "grove", "gr-r-gather", "An Unplugged Gathering"], ["learn", "maple", "mp-r-turnoff", "When It's Time to Turn It Off"], ["practice", "practice", "A Cozy Unplugged Family Evening", "A Cozy Unplugged Family Evening"]], "CM-007": [["learn", "oak", "ok-g-unplugged-day-you", "An Unplugged Day Each Week"], ["learn", "birch", "br-g-unplugged-day-you", "An Unplugged Day Each Week"], ["learn", "sequoia", "sq-g-unplugged-day-you", "An Unplugged Day Each Week"], ["practice", "practice", "An Unplugged Day Each Week", "An Unplugged Day Each Week"]]};
    Object.keys(U).forEach(function (b) { var a = USED[b] || (USED[b] = []); U[b].forEach(function (r) { if (!a.some(function (x) { return x[2] === r[2] && x[0] === r[0]; })) a.push(r); }); }); })();
  /* BLD995 used end */  var HREF = { practice: '/grove/#library=' }; // BLD 1198: Willow rests in the Field Guide's vault, so the shelf lists no Willow pieces
  // BLD 911: the six age trees live in The Grounded Way (/home/), which plays a guide or a lesson in its own window.
  var AGE_TREE = /^(maple|aspen|pine|birch|oak|sequoia)$/;
  function guideHref(tool, id) { return AGE_TREE.test(tool) ? '/home/?guide=' + encodeURIComponent(id) + '&tree=' + tool : HREF[tool] + encodeURIComponent(id); }
  var APPNAME = { maple: 'The Grounded Way', aspen: 'The Grounded Way', pine: 'The Grounded Way', birch: 'The Grounded Way', oak: 'The Grounded Way', sequoia: 'The Grounded Way', willow: 'Willow', grove: 'The Grove' };
  var FROM = { maple: 'The Grounded Way', aspen: 'The Grounded Way', pine: 'The Grounded Way', birch: 'The Grounded Way', oak: 'The Grounded Way', sequoia: 'The Grounded Way', willow: 'Willow', practice: 'Practice' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // BLD 1199: the end of life guides rest in the Field Guide's vault (field-guide/vault/guides-eol.js), so the shelf lists none of them.
  var VAULTED = { 'maple:dying': 1, 'oak:dying-loved': 1, 'oak:own-death': 1, 'oak:eol-plan': 1, 'oak:bedside': 1, 'oak:after-death': 1, 'sequoia:facing-death': 1, 'grove:hospice': 1, 'grove:hard-death': 1, 'grove:hard-things': 1 };
  function books(tool, id) { return (LINKS[tool + ':' + id] || []).filter(function (b) { return BOOKS[b]; }); }
  function html(tool, id) {
    var list = books(tool, id); if (!list.length) return '';
    return '<section class="gg-shelf no-print"><h3>From the Grounded shelf</h3><p class="gg-shelf-lead">Books from twenty years of study that sit close to this.</p><ul>'
      + list.map(function (b) { return '<li><a href="/library/#book=' + b + '"><b>' + esc(BOOKS[b][0]) + '</b></a> <span>' + esc(BOOKS[b][1]) + '</span></li>'; }).join('')
      + '</ul></section>';
  }
  function forBook(no) {
    var out = [];
    Object.keys(LINKS).forEach(function (k) { if (LINKS[k].indexOf(no) >= 0) { var i = k.indexOf(':'), tool = k.slice(0, i), id = k.slice(i + 1); if (tool === 'willow' || VAULTED[k]) return; out.push({ tool: tool, from: FROM[tool], title: TITLES[k] || id, href: guideHref(tool, id) }); } });
    // Pieces drawn from the book (GWG BLD 787), first.
    var used = (typeof USED !== 'undefined' && USED[no]) || [], seen = {};
    var mine = used.map(function (u) {
      var t = u[0], app = u[1], id = u[2], name = APPNAME[app] || app;
      if (app === 'willow') return null; // BLD 1198: Willow rests in the Field Guide's vault
      if (seen[t + id]) return null; seen[t + id] = 1;
      if (t === 'learn') return { tool: 'learn', from: name + ' Learn', title: u[3], href: AGE_TREE.test(app) ? '/home/?lesson=' + encodeURIComponent(id) + '&tree=' + app : '/' + app + '/#learn=' + encodeURIComponent(id) };
      if (t === 'page') return { tool: 'page', from: name + ', a page to read', title: u[3], href: AGE_TREE.test(app) ? '/home/?lesson=' + encodeURIComponent(id) + '&tree=' + app : '/' + app + '/#page=' + encodeURIComponent(id) };
      if (t === 'practice') return { tool: 'practice', from: 'Practice', title: u[3], href: HREF.practice + encodeURIComponent(id) };
      if (t === 'legacy') return { tool: 'legacy', from: name + ' Legacy Book', title: u[3], href: AGE_TREE.test(app) ? '/home/' : '/' + app + '/#legacy' };
      if (t === 'reading') return { tool: 'reading', from: name + ' Readings', title: u[3], href: AGE_TREE.test(app) ? '/home/#library' : '/' + app + '/#reading=' + encodeURIComponent(id) };
      return null;
    }).filter(Boolean);
    return mine.concat(out);
  }
  window.GGShelf = { html: html, books: books, forBook: forBook };
  if (!document.getElementById('gg-shelf-css')) {
    var st = document.createElement('style'); st.id = 'gg-shelf-css';
    st.textContent = '.gg-shelf{margin-top:22px;padding-top:14px;border-top:1px solid var(--line,#E2D8C3);}.gg-shelf h3{margin-top:0;}.gg-shelf-lead{font-size:.9em;opacity:.8;margin:2px 0 6px;}.gg-shelf ul{margin:0;padding-left:20px;}.gg-shelf li{margin:4px 0;}.gg-shelf li span{opacity:.75;font-size:.92em;}';
    (document.head || document.documentElement).appendChild(st);
  }
})();
