// Content for the English coach: scenarios, vocabulary decks, tests and drills.
// Vocabulary lines are "english|français|example".

const VERSION = '1.1', NEWS = 'Gratuite et utilisable sans Internet : conversations guidées, corrections et modèles d’e-mails.';

const DEFAULT_ABOUT = `PhD student in geosciences (coastal hazards, GIS, remote sensing), from Morocco.
Speaks French at an advanced level. English around B1.
Preparing a semester of Master-level GIS courses in Timișoara, Romania.`;

const SCENARIOS = [
  { id: 'passport', group: 'Arrival', title: 'Passport control in Bucharest', fr: "Tu arrives de Marrakech. L'agent te pose des questions sur ton séjour.",
    setting: 'Passport control at Bucharest Henri Coandă airport. The learner has just landed from Marrakech with a long-stay student visa.',
    role: 'a polite but formal border officer', goals: ['Explain the purpose and length of your stay', 'Say where you will live and study', 'Answer one unexpected question'],
    phrases: ["I'm here for an exchange semester at…", "I'll be staying until…", 'Here is my invitation letter.'] },
  { id: 'tarom', group: 'Arrival', title: 'Connecting flight to Timișoara', fr: 'Enregistrement du vol TAROM, un bagage et un changement de porte.',
    setting: 'TAROM check-in desk at Bucharest airport, for the domestic flight to Timișoara. A small problem comes up: the bag is slightly overweight or the gate changes.',
    role: 'a TAROM check-in agent', goals: ['Check in and drop your bag', 'Solve the small problem', 'Confirm the gate and boarding time'],
    phrases: ["I'd like to check in for…", 'Is there a fee for…?', 'Could you repeat the gate, please?'] },
  { id: 'dorm', group: 'Arrival', title: 'Checking in at the dormitory', fr: 'Clés, règles, caution : ton arrivée à la résidence universitaire.',
    setting: 'Reception of a university dormitory in Timișoara, in the evening.',
    role: 'the dormitory administrator, friendly and a bit tired', goals: ['Give your name and reservation details', 'Ask about the deposit and house rules', 'Report one thing missing in the room'],
    phrases: ['I have a room booked under…', 'What time are quiet hours?', "There doesn't seem to be a…"] },
  { id: 'roommate', group: 'Arrival', title: 'Meeting your roommate', fr: 'Première discussion et règles de vie commune.',
    setting: 'A shared dormitory room. The roommate is an exchange student from Poland or Turkey.',
    role: 'an easy-going roommate studying computer science', goals: ['Introduce yourself naturally', 'Agree on sleep, noise and cleaning', 'Suggest doing something together'],
    phrases: ['Do you mind if I…?', "I'm more of a morning person.", 'Do you fancy going to…?'] },
  { id: 'erasmus', group: 'University', title: 'The Erasmus office', fr: "Documents, certificat d'arrivée, modification du Learning Agreement.",
    setting: 'International relations office of the university. The learner must register and ask for the certificate of arrival; one document is missing.',
    role: 'an Erasmus coordinator, helpful and organised', goals: ['Ask for your certificate of arrival', 'Find out which document is missing', 'Ask how to change a course in your Learning Agreement'],
    phrases: ['I need to have this signed.', 'What is the deadline for…?', "I'd like to swap one course for another."] },
  { id: 'permit', group: 'University', title: 'Residence permit appointment', fr: "Demander un titre de séjour et comprendre la liste des pièces.",
    setting: 'Immigration office counter in Timișoara. The learner applies for a residence permit as a student.',
    role: 'an immigration office clerk who speaks clearly but quickly', goals: ['Explain what you are applying for', 'Check the list of documents', 'Ask when and how to collect the card'],
    phrases: ["I'd like to apply for…", 'Do you need the original or a copy?', 'How long does it usually take?'] },
  { id: 'bank', group: 'University', title: 'Opening a bank account', fr: 'Ouvrir un compte étudiant et poser des questions sur les frais.',
    setting: 'A bank branch near the campus. The learner wants a student account to receive the scholarship.',
    role: 'a bank adviser', goals: ['Explain why you need an account', 'Ask about fees and the card', 'Ask how to receive a transfer from abroad'],
    phrases: ['Are there any monthly fees?', 'I receive a scholarship in euros.', 'How do I set up the app?'] },
  { id: 'professor', group: 'University', title: 'First meeting with your host professor', fr: "Te présenter, expliquer tes objectifs, planifier le semestre.",
    setting: "The host professor's office in the Department of Geography. First meeting of the mobility.",
    role: 'a warm but demanding geography professor who works with GIS', goals: ['Introduce yourself and your background', 'Explain what you want to achieve here', 'Agree on a next step and a date'],
    phrases: ['Thank you for making time to see me.', 'My main objective here is to…', 'Would it be possible to meet every two weeks?'] },
  { id: 'thesis', group: 'University', title: 'My thesis in two minutes', fr: 'Présente ton sujet en 2 minutes, puis réponds aux questions.',
    setting: 'A PhD seminar. The learner gives a two-minute pitch of the thesis, then the audience asks questions.',
    role: 'the seminar chair, then two curious researchers (one in GIS, one in geomorphology)', goals: ['State the problem and why it matters', 'Explain your data and methods simply', 'Answer two questions from the audience'],
    phrases: ['My research looks at…', 'The aim is to build…', "That's a good point. What I mean is…"] },
  { id: 'gisclass', group: 'University', title: 'In the GIS class', fr: "Suivre un cours, poser des questions, demander de reformuler.",
    setting: 'A Master-level GIS practical class. The teacher explains weighted overlay and coordinate systems.',
    role: 'a GIS lecturer who explains one short idea at a time and checks understanding', goals: ['Ask for clarification of one idea', 'Explain a problem on your screen', 'Give your opinion on a method'],
    phrases: ['Could you go over that again?', 'What is the difference between… and…?', 'My layers are not lining up.'] },
  { id: 'groupwork', group: 'University', title: 'Remote sensing group project', fr: 'Répartir le travail et discuter du choix des images.',
    setting: 'A student project group choosing satellite images (optical or radar) to map floods.',
    role: 'a motivated classmate who sometimes disagrees', goals: ['Suggest a data source and justify it', 'Disagree politely once', 'Divide the tasks and set a deadline'],
    phrases: ["I see your point, but…", 'How about using… instead?', "I'll take care of the…"] },
  { id: 'market', group: 'Daily life', title: 'At the supermarket', fr: "Trouver un produit, demander les ingrédients, payer.",
    setting: 'A supermarket in Timișoara. The learner looks for products and asks about ingredients.',
    role: 'a shop assistant, then the cashier', goals: ['Ask where something is', 'Ask what is in a product', 'Handle the payment and the bag'],
    phrases: ['Where can I find…?', 'Does this contain…?', 'Can I pay by card?'] },
  { id: 'doctor', group: 'Daily life', title: 'Seeing a doctor', fr: 'Décrire des symptômes simples et comprendre les consignes.',
    setting: 'A student clinic. The learner has an ordinary problem such as a bad cold or a sore ankle.',
    role: 'a calm general practitioner. Keep the medical side ordinary; this is language practice only', goals: ['Describe the problem and when it started', "Answer the doctor's questions", 'Repeat the instructions to check them'],
    phrases: ["I've had a sore throat since…", 'It hurts when I…', 'So I should take it twice a day, right?'] },
  { id: 'transport', group: 'Daily life', title: 'Trams and tickets', fr: "Demander ton chemin et acheter un abonnement étudiant.",
    setting: 'A tram stop in Timișoara. The learner is a bit lost and wants to reach the university.',
    role: 'a local resident who likes to chat', goals: ['Ask for directions', 'Ask how tickets or student passes work', 'Check the directions by repeating them'],
    phrases: ['Excuse me, does this tram go to…?', 'Which stop should I get off at?', 'So I change at…, is that right?'] },
  { id: 'friends', group: 'Daily life', title: 'Making friends at a student evening', fr: "Bavarder, rebondir, proposer une sortie.",
    setting: 'A welcome evening for exchange students in a café in Timișoara.',
    role: 'an outgoing exchange student from Spain', goals: ['Start the conversation', 'Talk about Morocco and your interests', 'Exchange contacts or plan something'],
    phrases: ['So what brings you here?', "I've always wanted to…", 'We should definitely do that!'] },
  { id: 'free', group: 'Daily life', title: 'Free conversation', fr: "Parle de ce que tu veux : ta journée, ta thèse, l'actualité.",
    setting: 'A relaxed chat with no fixed topic.', role: 'a friendly English-speaking friend who is curious about everything', goals: ['Speak about your day or your week', 'Ask at least two questions', 'Give an opinion and explain it'],
    phrases: ['Guess what happened today…', 'What about you?', 'The way I see it…'] }
];

const EMAILS = [
  { id: 'intro', title: 'Introduce yourself to your host professor', fr: "Écris à ton professeur d'accueil : qui tu es, ta thèse, tes dates, et demande un premier rendez-vous.", tip: 'Dear Professor …, / I am writing to introduce myself…' },
  { id: 'housing', title: 'Ask about accommodation', fr: "Écris au service des logements : une chambre de fin février à juillet, le prix, comment réserver.", tip: 'I would like to enquire about…' },
  { id: 'agreement', title: 'Change your Learning Agreement', fr: "Écris au bureau Erasmus : un cours est annulé, propose un remplacement et demande la procédure.", tip: 'I have just learned that… / Would it be possible to…' },
  { id: 'followup', title: 'Follow up politely', fr: "Tu n'as pas eu de réponse depuis dix jours. Relance poliment.", tip: 'I am following up on my email of… / I would be grateful if…' },
  { id: 'data', title: 'Request a dataset', fr: "Demande à un chercheur l'accès à ses données (MNT, images, séries de pluie) et explique l'usage.", tip: 'I came across your paper on… / I was wondering whether…' },
  { id: 'absence', title: 'Explain an absence', fr: "Tu rates un cours à cause d'un rendez-vous pour le titre de séjour. Préviens et demande comment rattraper.", tip: 'I am afraid I will not be able to… / How can I catch up on…' },
  { id: 'feedback', title: 'Ask for feedback on a draft', fr: "Envoie ton chapitre et demande des remarques précises, avec une date souhaitée.", tip: 'Please find attached… / I would particularly welcome your comments on…' },
  { id: 'thanks', title: 'Thank someone after a meeting', fr: "Remercie ton professeur et résume les décisions prises.", tip: 'Thank you for taking the time to… / As agreed, I will…' }
];

const DECKS = [
  { id: 'gis', name: 'GIS', fr: 'SIG', words: `layer|couche|Add the road layer on top of the relief.
overlay|superposition|We ran an overlay of slope and land use.
raster|raster, image matricielle|Convert the raster to a lower resolution.
vector data|données vectorielles|Vector data store points, lines and polygons.
attribute table|table attributaire|Open the attribute table and add a field.
buffer zone|zone tampon|Create a 100-metre buffer zone around the river.
coordinate system|système de coordonnées|Both layers must use the same coordinate system.
to clip|découper (une couche)|Clip the map to the study area.
to reproject|reprojeter|You need to reproject the data before measuring areas.
to digitise|numériser|I digitised the shoreline by hand.
weighted overlay|superposition pondérée|A weighted overlay combines several risk factors.
digital elevation model (DEM)|modèle numérique de terrain (MNT)|The DEM has a resolution of 12.5 metres.
slope|pente|Slope is steeper near the cliff.
hillshade|ombrage du relief|A hillshade makes the relief easier to read.
contour line|courbe de niveau|Contour lines are drawn every ten metres.
scale bar|échelle graphique|Don't forget the scale bar on your map.
to line up|s'aligner, coïncider|The two layers don't line up.
dataset|jeu de données|This dataset covers the whole coast.` },
  { id: 'rs', name: 'Remote sensing', fr: 'Télédétection', words: `satellite imagery|images satellites|We used free satellite imagery from Sentinel-2.
band|bande spectrale|The near-infrared band is useful for vegetation.
swath|fauchée|The sensor has a swath of 290 km.
revisit time|période de revisite|A short revisit time helps monitor floods.
cloud cover|couverture nuageuse|Choose images with less than 10% cloud cover.
ground truth|vérité terrain|We collected ground truth in the field.
backscatter|rétrodiffusion|Smooth water has low backscatter.
speckle|chatoiement (bruit radar)|Filter the speckle before classifying.
atmospheric correction|correction atmosphérique|Apply an atmospheric correction first.
supervised classification|classification supervisée|Supervised classification needs training samples.
training sample|échantillon d'apprentissage|Draw training samples for each class.
to outperform|surpasser|This model outperforms the previous one.
accuracy assessment|évaluation de la précision|An accuracy assessment is missing in the paper.
time series|série temporelle|The time series starts in 1984.
pixel size|taille du pixel|Pixel size limits what you can detect.
near-infrared|proche infrarouge|Healthy plants reflect near-infrared light.
to detect changes|détecter des changements|We compared two dates to detect changes.
footage|images vidéo, séquence|The drone footage shows the collapsed cliff.` },
  { id: 'geostat', name: 'Geostatistics', fr: 'Géostatistique', words: `kriging|krigeage|Kriging gives an estimate and its uncertainty.
variogram|variogramme|The variogram shows how values change with distance.
nugget effect|effet de pépite|A high nugget effect suggests measurement noise.
sill|palier|The curve levels off at the sill.
range|portée|Beyond the range, points are no longer correlated.
lag distance|pas (distance de décalage)|We used a lag distance of 500 metres.
spatial autocorrelation|autocorrélation spatiale|Rainfall shows strong spatial autocorrelation.
sampling design|plan d'échantillonnage|The sampling design was not random.
sample size|taille de l'échantillon|The sample size is too small.
outlier|valeur aberrante|Remove the outliers before fitting the model.
cross-validation|validation croisée|Cross-validation gave an error of 8%.
to interpolate|interpoler|We interpolated rainfall between stations.
standard deviation|écart-type|The standard deviation is about 3 mm.
to fit a model|ajuster un modèle|We fitted a spherical model to the data.
uncertainty|incertitude|Always report the uncertainty.
trend|tendance|There is a clear upward trend.` },
  { id: 'coast', name: 'Coastal hazards', fr: 'Risques côtiers', words: `hazard|aléa|A hazard becomes a risk when people are exposed.
exposure|exposition|Exposure is higher near the harbour.
vulnerability|vulnérabilité|Vulnerability depends on buildings and people.
shoreline retreat|recul du trait de côte|Shoreline retreat reached two metres a year.
cliff|falaise|The cliff is made of soft marl.
rockfall|éboulement, chute de blocs|A rockfall closed the beach path.
landslide|glissement de terrain|Heavy rain triggered a landslide.
to trigger|déclencher|Waves at the base can trigger a collapse.
to collapse|s'effondrer|Part of the cliff collapsed last winter.
storm surge|surcote de tempête|The storm surge flooded the car park.
wave run-up|jet de rive|Wave run-up reached the road.
longshore drift|dérive littorale|Longshore drift carries sand to the south.
foredune|avant-dune, dune bordière|The foredune protects the houses behind it.
sediment budget|bilan sédimentaire|The sediment budget of the beach is negative.
flash flood|crue soudaine|Flash floods are common in dry valleys.
runoff|ruissellement|Runoff increases on bare soil.
catchment|bassin versant|The catchment covers 120 square kilometres.
return period|période de retour|A flood with a 100-year return period.
setback line|zone de recul (non constructible)|New houses must be behind the setback line.
early warning system|système d'alerte précoce|An early warning system saves lives.
to mitigate|atténuer, réduire|Vegetation helps mitigate erosion.
susceptibility map|carte de susceptibilité|The susceptibility map shows five classes.` },
  { id: 'uni', name: 'University life', fr: 'Vie universitaire', words: `to enrol in|s'inscrire à|I'd like to enrol in the GIS course.
assignment|devoir à rendre|The assignment is due on Monday.
deadline|date limite|Can we extend the deadline?
office hours|heures de permanence|Her office hours are on Tuesday morning.
syllabus|programme du cours|The syllabus lists the weekly topics.
supervisor|directeur de thèse, encadrant|My supervisor suggested this method.
lecture|cours magistral|The lecture starts at ten.
library|bibliothèque|I work in the library in the evening.
bookshop|librairie|Buy the book in the bookshop.
draft|brouillon, version provisoire|I'll send you a first draft on Friday.
credit|crédit (ECTS)|This course is worth six credits.
grant|bourse, subvention|My grant arrives at the end of the month.
to hand in|rendre (un travail)|Please hand in your report by noon.
to attend|assister à|I attend three courses this semester.
to sit an exam|passer un examen|We sit the exam in June.
transcript|relevé de notes|I need an official transcript.` },
  { id: 'travel', name: 'Travel and paperwork', fr: 'Voyage et papiers', words: `boarding pass|carte d'embarquement|Show your boarding pass at the gate.
layover|escale|I have a three-hour layover in Bucharest.
carry-on|bagage cabine|My laptop is in my carry-on.
baggage claim|retrait des bagages|Meet me at baggage claim.
delayed|retardé|The flight is delayed by an hour.
aisle seat|siège côté couloir|I'd prefer an aisle seat.
purpose of your visit|motif du séjour|What is the purpose of your visit?
residence permit|titre de séjour|I'm applying for a residence permit.
proof of address|justificatif de domicile|They asked for proof of address.
health insurance|assurance maladie|Is health insurance compulsory?
to fill in a form|remplir un formulaire|Please fill in this form.
valid until|valable jusqu'au|My passport is valid until 2031.
currency exchange|bureau de change|The currency exchange closes at six.
to queue|faire la queue|We queued for an hour.` },
  { id: 'daily', name: 'Daily life', fr: 'Vie quotidienne', words: `rent|loyer|The rent includes heating.
deposit|caution|You get the deposit back in July.
laundry|lessive|I do my laundry on Sundays.
groceries|courses alimentaires|I need to buy some groceries.
receipt|ticket de caisse, reçu|Keep the receipt.
to top up|recharger|I need to top up my phone.
to run out of|ne plus avoir de|We've run out of milk.
sore throat|mal de gorge|I woke up with a sore throat.
prescription|ordonnance|You need a prescription for this.
chemist's|pharmacie|There's a chemist's on the corner.
to get off|descendre (bus, tram)|Get off at the next stop.
to hang out|passer du temps ensemble|We usually hang out in the park.
to catch up|se donner des nouvelles|Let's catch up over coffee.
to look forward to|avoir hâte de|I'm looking forward to the trip.
noisy|bruyant|The street is noisy at night.
to feel like|avoir envie de|I don't feel like cooking tonight.
to get used to|s'habituer à|You'll get used to the cold.
actually|en fait (et non « actuellement »)|Actually, I'm from Morocco.` },
  { id: 'academic', name: 'Academic phrases', fr: 'Anglais académique', words: `to aim to|viser à|This study aims to map flood hazards.
to carry out|réaliser, mener|We carried out a field survey.
findings|résultats, conclusions|Our findings confirm this trend.
according to|selon|According to Smith, erosion is accelerating.
however|cependant|However, the data are limited.
whereas|tandis que|The north is stable, whereas the south is retreating.
therefore|par conséquent|The area is flat; therefore, it floods easily.
to account for|expliquer ; représenter|Rainfall accounts for most of the variation.
to highlight|mettre en évidence|The map highlights the risk areas.
likely to|susceptible de|This slope is likely to fail.
due to|à cause de, en raison de|The delay was due to bad weather.
in line with|conforme à, en accord avec|This is in line with earlier work.
a gap in the literature|une lacune dans la littérature|There is a gap in the literature on this coast.
framework|cadre (conceptuel)|We propose a new framework.
reliable|fiable|The older maps are less reliable.
to draw a conclusion|tirer une conclusion|It is too early to draw a conclusion.
limitation|limite (d'une étude)|One limitation is the short time series.
further research|recherches complémentaires|Further research is needed.` },
  { id: 'talk', name: 'Speaking with ease', fr: 'Parler sans hésiter', words: `let me think|laisse-moi réfléchir|Let me think… I'd say about two hours.
what I mean is|ce que je veux dire, c'est|What I mean is that the scale is wrong.
to be honest|pour être honnête|To be honest, I didn't understand.
how do you say|comment dit-on|How do you say this in English?
in other words|autrement dit|In other words, the risk is higher.
it depends on|cela dépend de|It depends on the season.
as far as I know|à ma connaissance|As far as I know, the lab is open.
could you say that again|pouvez-vous répéter|Sorry, could you say that again?
I see what you mean|je vois ce que tu veux dire|I see what you mean, but I'm not sure.
that reminds me|ça me rappelle|That reminds me, I need to email her.
by the way|au fait|By the way, are you free tomorrow?
to figure out|comprendre, trouver la solution|I can't figure out this error.
to sort out|régler (un problème)|I need to sort out my papers.
to end up|finir par|We ended up staying at home.
roughly|à peu près|It takes roughly ten minutes.
I'd rather|je préférerais|I'd rather meet in the morning.` }
];

// [level, sentence, correct answer, wrong, wrong, short explanation in French, error type]
const QUESTIONS = [
  ['A2', 'There ___ many students in the lab yesterday.', 'were', 'was', 'are', "Passé + pluriel : were.", 'tense'],
  ['A2', 'I ___ coffee every morning before class.', 'drink', 'am drinking', 'drinks', "Habitude : présent simple.", 'tense'],
  ['A2', 'This bag is ___ than mine.', 'heavier', 'more heavy', 'heaviest', "Adjectif court : -er than.", 'word form'],
  ['A2', 'How ___ does a tram ticket cost?', 'much', 'many', 'long', "Prix : how much.", 'vocabulary'],
  ['A2', "He doesn't ___ Romanian.", 'speak', 'speaks', 'speaking', "Après doesn't : base verbale.", 'agreement'],
  ['A2', 'We ___ to Bucharest last week.', 'flew', 'fly', 'have flown', "Date passée (last week) : prétérit.", 'tense'],
  ['A2', 'My flight leaves ___ 6:40.', 'at', 'on', 'in', "Heure précise : at.", 'preposition'],
  ['A2', '___ you like some water?', 'Would', 'Do', 'Are', "Offre polie : Would you like.", 'register'],

  ['B1', 'I ___ in this lab since September.', 'have worked', 'work', 'am working', "Since + action qui continue : present perfect.", 'tense'],
  ['B1', 'If it rains tomorrow, we ___ the fieldwork.', 'will cancel', 'would cancel', 'cancelled', "If + présent, puis will.", 'tense'],
  ['B1', 'Could you tell me where ___?', 'the Erasmus office is', 'is the Erasmus office', 'does the Erasmus office', "Question indirecte : ordre sujet + verbe.", 'word order'],
  ['B1', "I'm used to ___ with French software.", 'working', 'work', 'worked', "Be used to + -ing.", 'word form'],
  ['B1', 'She gave me some useful ___.', 'advice', 'advices', 'an advice', "Advice est indénombrable.", 'plural'],
  ['B1', 'I look forward to ___ you.', 'meeting', 'meet', 'met', "Look forward to + -ing.", 'word form'],
  ['B1', 'The samples ___ collected in 2024.', 'were', 'was', 'have', "Passif au passé, sujet pluriel : were collected.", 'agreement'],
  ['B1', 'The power went out while I ___ the report.', 'was writing', 'have written', 'am writing', "Action en cours dans le passé : was + -ing.", 'tense'],
  ['B1', "You ___ submit the form before Friday; it's compulsory.", 'have to', 'can', 'might', "Obligation : have to.", 'vocabulary'],
  ['B1', "I'm interested ___ coastal erosion.", 'in', 'on', 'by', "Interested in.", 'preposition'],
  ['B1', 'She said that she ___ call me the next day.', 'would', 'will', 'can', "Discours indirect au passé : will devient would.", 'tense'],
  ['B1', "There isn't ___ time before the meeting.", 'much', 'many', 'lots', "Indénombrable + négation : much.", 'vocabulary'],
  ['B1', 'This is the professor ___ supervises my work.', 'who', 'which', 'whose', "Personne, sujet : who.", 'pronoun'],
  ['B1', "I haven't finished my poster ___.", 'yet', 'already', 'still', "Négation + pas encore : yet, en fin de phrase.", 'vocabulary'],
  ['B1', 'He depends ___ his scholarship.', 'on', 'of', 'from', "Depend on (et non « of »).", 'preposition'],
  ['B1', 'You speak English ___ than last month.', 'better', 'more good', 'best', "Good, better, the best.", 'word form'],
  ['B1', 'The flood was caused ___ heavy rainfall.', 'by', 'from', 'of', "Agent du passif : by.", 'preposition'],
  ['B1', 'She works as ___ engineer in Bucharest.', 'an', 'the', '(nothing)', "Métier : article a/an obligatoire.", 'article'],
  ['B1', '___ life in Timișoara is quite calm.', '(nothing)', 'The', 'A', "Généralité avec nom abstrait : pas d'article.", 'article'],

  ['B2', 'If I had known, I ___ earlier.', 'would have come', 'would come', 'had come', "Regret dans le passé : would have + participe.", 'tense'],
  ['B2', 'The report needs ___ before Monday.', 'to be checked', 'to check', 'be checked', "Need + to be + participe.", 'word form'],
  ['B2', '___ the bad weather, we completed the survey.', 'Despite', 'Although', 'However', "Despite + nom ; although + phrase.", 'vocabulary'],
  ['B2', 'By the time you arrive tonight, we ___ dinner.', 'will have finished', 'finish', 'are finishing', "Action achevée avant un moment futur.", 'tense'],
  ['B2', 'I wish I ___ more time last week.', 'had had', 'have', 'would have', "Regret passé : wish + past perfect.", 'tense'],
  ['B2', 'The map, ___ was made in 2020, is out of date.', 'which', 'that', 'what', "Entre virgules : which, jamais that.", 'pronoun'],
  ['B2', 'She suggested ___ a larger sample.', 'using', 'to use', 'use', "Suggest + -ing.", 'word form'],
  ['B2', 'The results are consistent ___ previous studies.', 'with', 'to', 'of', "Consistent with.", 'preposition'],
  ['B2', 'Not only ___ late, but he also forgot his laptop.', 'was he', 'he was', 'he had been', "Not only en tête : inversion.", 'word order'],
  ['B2', 'The shoreline is said ___ by 20 metres.', 'to have retreated', 'that it retreated', 'retreating', "Be said to + infinitif passé.", 'word form'],
  ['B2', 'I had my laptop ___ yesterday.', 'repaired', 'repair', 'to repair', "Faire faire : have + objet + participe.", 'word form'],
  ['B2', 'The larger the sample, ___ the estimate.', 'the more reliable', 'more reliable', 'the most reliable', "Plus… plus : the + comparatif, the + comparatif.", 'word order'],
  ['B2', "He never replied. He ___ have seen my email.", "can't", "shouldn't", "hadn't", "Déduction négative : can't have + participe.", 'vocabulary'],
  ['B2', 'We need to carry ___ further tests.', 'out', 'up', 'off', "Carry out = réaliser.", 'vocabulary'],
  ['B2', 'Our method differs ___ theirs in two ways.', 'from', 'of', 'than', "Differ from.", 'preposition'],
  ['B2', 'The number of floods ___ increased.', 'has', 'have', 'are', "The number of… + singulier.", 'agreement'],
  ['B2', "I'd appreciate it if you ___ reply by Friday.", 'could', 'can', 'will', "Demande formelle : if you could.", 'register'],
  ['B2', 'There is ___ evidence to support this claim.', 'little', 'few', 'a few', "Evidence est indénombrable : little.", 'vocabulary'],

  ['C1', 'Had the sensors been calibrated, last year\'s error ___ smaller.', 'would have been', 'will have been', 'had been', "Inversion à la place de if + would have.", 'tense'],
  ['C1', 'Little ___ that the cliff would collapse the next day.', 'did they know', 'they knew', 'they did know', "Little en tête : inversion.", 'word order'],
  ['C1', 'The findings should be interpreted ___ caution.', 'with', 'by', 'in', "With caution.", 'preposition'],
  ['C1', 'The study sheds light ___ dune dynamics.', 'on', 'over', 'to', "Shed light on = éclairer.", 'preposition'],
  ['C1', '___, the model performs well on steep slopes.', 'On the whole', 'At the whole', 'In whole', "On the whole = dans l'ensemble.", 'vocabulary'],
  ['C1', 'The committee recommended that the deadline ___ extended.', 'be', 'being', 'been', "Recommend that + subjonctif (be).", 'tense'],
  ['C1', 'The assumption is ___ to be true in arid areas.', 'unlikely', 'improbable', 'hardly', "Be unlikely to.", 'vocabulary'],
  ['C1', 'Rarely ___ such rapid erosion been recorded.', 'has', 'have', 'did', "Rarely en tête : inversion, sujet singulier.", 'word order'],
  ['C1', 'The two datasets are not comparable, ___ they use different projections.', 'as', 'despite', 'whereas', "As = puisque, car.", 'vocabulary'],
  ['C1', 'Our results fall ___ of the expected accuracy.', 'short', 'down', 'under', "Fall short of = ne pas atteindre.", 'vocabulary']
];

const CLIPS = [
  { title: 'Airport announcement', lines: ['Good afternoon. This is an announcement for passengers flying to Timișoara. The departure gate has changed from B4 to A7, and boarding will now begin at ten past three. Please have your boarding pass and passport ready.'],
    q: [['Which gate should passengers go to?', 'A7', 'B4', 'A4'], ['When does boarding begin?', '3:10', '3:20', '2:50']] },
  { title: 'Dormitory rules', lines: ["You're in room 214, on the second floor. Quiet hours start at eleven, and guests have to leave by ten. The washing machines are in the basement, but you need to book a slot online first."],
    q: [['What must you do before using the washing machines?', 'Book a slot online', 'Buy a token', 'Ask at reception'], ['When do guests have to leave?', 'By ten', 'By eleven', 'By midnight']] },
  { title: "The professor's feedback", lines: ["I've read your outline, and I like the overall idea. My only concern is the time frame: four months is rather short for both fieldwork and modelling. I'd suggest you focus on the modelling here, and leave the field campaign for when you're back home."],
    q: [["What is the professor's concern?", 'There is not enough time', 'The topic is not original', 'The data are missing'], ['What does the professor suggest?', 'Focusing on the modelling', 'Doing the fieldwork first', 'Changing the topic']] },
  { title: 'Remote sensing lecture', lines: ["Optical images are easy to interpret, but they're useless when it's cloudy. Radar, on the other hand, can see through clouds and works at night. The drawback is that radar images contain speckle, so they need filtering before you can use them."],
    q: [['What is the advantage of radar?', 'It works through clouds', 'It is easier to interpret', 'It is cheaper'], ['Why do radar images need filtering?', 'To reduce speckle', 'To remove clouds', 'To sharpen the colours']] },
  { title: 'At the Erasmus office', lines: ["We've received your transcript, but your insurance certificate is missing. If you send it by Thursday, I can issue your student card on Friday. Otherwise you'll have to wait until after the holidays."],
    q: [['Which document is missing?', 'The insurance certificate', 'The transcript', 'A copy of the passport'], ['What happens if it arrives after Thursday?', 'You wait until after the holidays', 'You pay a fine', 'You must come in person']] },
  { title: 'Weekend plans', lines: ["A few of us were going to go hiking on Saturday, but the forecast looks awful, so we'll probably end up at the climbing gym instead. You should come along. You don't need any gear, they rent everything there."],
    q: [['Why did the plan change?', 'Bad weather is expected', 'Someone is ill', 'The trail is closed'], ['What do you need to bring?', 'Nothing', 'Climbing shoes', 'A rope']] },
  { title: 'A question after your talk', lines: ["Thanks for the talk. I was wondering how sensitive your index is to the weights you've chosen. Did you run any kind of sensitivity analysis, or were the weights based purely on expert opinion?"],
    q: [['What is the question about?', 'How the weights affect the index', 'How the data were collected', 'How large the study area is'], ['What does the speaker want to check?', 'Whether the weights were tested', 'Whether the experts were paid', 'Whether the talk is published']] },
  { title: 'At the clinic', lines: ["It doesn't look serious, but I'd like to rule out an infection, so I'm sending you for a blood test. In the meantime, drink plenty of water and get some rest. Come back if the fever hasn't gone down in three days."],
    q: [['Why is a blood test needed?', 'To rule out an infection', 'To confirm an allergy', 'For the insurance'], ['When should the patient come back?', 'If the fever lasts more than three days', 'The next morning', 'Only if the test is negative']] }
];

const TALKS = [
  ['Describe your research to someone who knows nothing about it.', 'What do you study? Where? Why is it useful?'],
  ['Talk about a place on the Moroccan coast that you like.', 'Where is it? What does it look like? What is changing there?'],
  ['Explain why you chose Timișoara for your mobility.', 'What will you study? What do you expect? What worries you?'],
  ['Tell the story of a day of fieldwork.', 'Where did you go? What went wrong? What did you learn?'],
  ['Describe a normal day in your life.', 'Morning, work, evening. What would you change?'],
  ['Explain what GIS is, with one example.', 'What is a layer? What can you combine? What is the result?'],
  ['Talk about a problem you solved recently.', 'What was the problem? What did you try? How did it end?'],
  ['Compare working alone and working in a team.', 'Which do you prefer? Why? Give an example.'],
  ['Describe Moroccan food to a Romanian friend.', 'One dish, its ingredients, when people eat it.'],
  ['Explain the difference between a hazard and a risk.', 'Definition, example on the coast, why it matters.'],
  ['What will you do in your first week in Timișoara?', 'Papers, university, people, city.'],
  ['Talk about a teacher or colleague who helped you.', 'Who? How? What did you learn?'],
  ['Should people be allowed to build close to the sea?', 'Your opinion, two reasons, one exception.'],
  ['Describe your plans after the PhD.', 'What? Where? Why?']
];

const SAY = [
  'I am looking for the international office.', 'My flight to Timișoara was delayed by two hours.', 'Could you please repeat the last question?', 'I would like to change one course in my Learning Agreement.',
  'The three layers use the same coordinate system.', 'We thought the third measurement was wrong.', 'The survey was carried out along the northern shoreline.', 'I live on the third floor, near the library.',
  'These cliffs are steeper than those near the harbour.', 'The highest values are found in the south.', 'I have already sent you the first version of my chapter.', 'The weather was worse than we had expected.',
  'She usually hikes in the hills at the weekend.', 'It is easier to leave the sheets on the chair.', 'This year the research focuses on coastal hazards.', 'Thank you for your thoughtful feedback.',
  'The results suggest that erosion is getting faster.', 'Would it be possible to meet on Thursday at three thirty?', 'I would rather walk than wait for the next tram.', 'The analysis highlights a clear relationship between slope and rockfalls.',
  'He asked whether the images had been corrected.', 'We should have checked the variables earlier.', 'I am used to working with satellite images.', 'The hotel has an interesting view of the whole harbour.'
];

// French ideas to express in good academic English
const REWRITES = [
  "Cette étude vise à cartographier les zones exposées aux inondations.", "Les résultats montrent que le recul du trait de côte s'est accéléré depuis 2010.", "Malgré le manque de données, nous avons pu estimer les débits.",
  "La plupart des falaises sont constituées de roches tendres.", "Cette méthode est plus fiable que celles utilisées auparavant.", "Il existe peu d'études sur cette partie du littoral.",
  "Les images ont été corrigées avant d'être classées.", "La pente explique en grande partie la répartition des éboulements.", "Nous supposons que les pluies intenses déclenchent les glissements.",
  "L'une des limites de ce travail est la courte durée de la série de données.", "Ces résultats concordent avec ceux obtenus au Portugal.", "Des recherches complémentaires sont nécessaires pour confirmer cette hypothèse.",
  "Plus la résolution est fine, plus le temps de calcul est long.", "Les dunes jouent un rôle de protection contre les tempêtes.", "Le modèle surestime légèrement les surfaces inondées."
];

const WRITING = [
  'Write 5 to 7 sentences to introduce yourself and your research to your future classmates.',
  'Write 5 to 7 sentences about a problem you had recently and how you solved it.',
  'Write 5 to 7 sentences comparing life in Morocco with what you expect in Romania.',
  'Write 5 to 7 sentences explaining why coastal risks matter, for a general audience.',
  'Write 5 to 7 sentences about what you learned this week and what you will do next week.',
  'Write 5 to 7 sentences giving your opinion: should field trips be compulsory for geography students?',
  'Write a short email to a professor asking to postpone a meeting. Give a reason and propose a new date.',
  'Write 5 to 7 sentences describing a map or a figure from your work.'
];

const ERROR_TYPES = {
  tense: ['Verb tenses', 'temps des verbes'], article: ['Articles', 'a, an, the'], preposition: ['Prepositions', 'in, on, at, of…'], agreement: ['Agreement', 'accord sujet-verbe'],
  'word order': ['Word order', 'ordre des mots'], 'word form': ['Word form', '-ing, comparatif, nom ou adjectif'], plural: ['Plurals', 'singulier, pluriel, indénombrable'], pronoun: ['Pronouns', 'who, which, it, they'],
  vocabulary: ['Word choice', 'mot inexact'], 'false friend': ['False friends', 'faux amis avec le français'], register: ['Tone', 'trop familier ou trop direct'], spelling: ['Spelling', 'orthographe'], other: ['Other', 'autre']
};
