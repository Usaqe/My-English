// Everything the app needs to teach without Internet: guided scenes, model texts, and more listening and grammar.
// A scene is one line per turn: "what the other person says|traduction|ce que tu peux répondre|a possible answer".
// The last line of a scene is the goodbye: "text|traduction".

const SCRIPTS = {
  passport: `Good evening. Your passport, please. What is the purpose of your visit?|Bonsoir. Votre passeport, s'il vous plaît. Quel est le motif de votre séjour ?|Dis que tu viens pour un semestre d'échange à l'université.|Good evening. Here you are. I'm here for an exchange semester at the university in Timișoara.
I see. And how long are you planning to stay in Romania?|Je vois. Et combien de temps comptez-vous rester en Roumanie ?|Dis jusqu'à quand tu restes.|I'll be staying for about five months, until the end of July.
Where will you be living during your stay?|Où allez-vous loger pendant votre séjour ?|Dis où tu loges.|I have a room in a university dormitory in Timișoara.
Do you have a document from the university?|Avez-vous un document de l'université ?|Montre ta lettre d'invitation.|Yes, here is my invitation letter. It comes from the international office.
How will you cover your expenses here?|Comment allez-vous payer vos dépenses ici ?|Parle de ta bourse.|I have an Erasmus scholarship, and I also have some savings.
One last question. What exactly do you study?|Dernière question. Qu'étudiez-vous exactement ?|Explique ton domaine en une phrase simple.|I'm a PhD student in geosciences. I study coastal risks with maps and satellite images.
Thank you, everything is in order. Welcome to Romania!|Merci, tout est en ordre. Bienvenue en Roumanie !`,
  tarom: `Hello! Where are you flying to today?|Bonjour ! Où allez-vous aujourd'hui ?|Dis ta destination et montre ta réservation.|Hello! I'm flying to Timișoara. Here is my booking.
Thank you. How many bags would you like to check in?|Merci. Combien de bagages voulez-vous enregistrer ?|Dis combien de valises tu as.|Just one suitcase, please. This backpack is my carry-on.
I'm afraid your suitcase is two kilos over the limit.|Votre valise dépasse malheureusement la limite de deux kilos.|Demande une solution ou le prix.|Oh, I see. Is there a fee for that, or could I move some things to my backpack?
You can move a few things if you like. Take your time.|Vous pouvez déplacer quelques affaires si vous voulez. Prenez votre temps.|Remercie et dis que c'est fait.|Thank you, that's very kind. I've taken out two books. Is it all right now?
Perfect. Would you prefer a window seat or an aisle seat?|Parfait. Préférez-vous une place côté hublot ou côté couloir ?|Choisis et dis pourquoi.|A window seat, please. I'd love to see the mountains.
Here is your boarding pass. The gate has changed to number twelve.|Voici votre carte d'embarquement. La porte a changé : c'est la douze.|Vérifie la porte et l'heure d'embarquement.|So it's gate twelve now. What time does boarding start?
Boarding starts in forty minutes. Have a pleasant flight!|L'embarquement commence dans quarante minutes. Bon vol !`,
  dorm: `Good evening! Are you a new resident?|Bonsoir ! Vous êtes un nouveau résident ?|Présente-toi et parle de ta réservation.|Good evening! Yes, I am. I have a room booked under my name for the whole semester.
Let me check. Ah yes, here you are. Did you have a good trip?|Laissez-moi vérifier. Ah oui, vous voilà. Vous avez fait bon voyage ?|Raconte ton voyage en deux phrases.|It was long but fine, thank you. I flew from Marrakech to Bucharest, and then to Timișoara.
You must be tired. Do you have any questions about the house rules?|Vous devez être fatigué. Avez-vous des questions sur le règlement ?|Demande les heures de silence et les visites.|Yes, please. What time are quiet hours, and can I have guests?
Quiet hours start at eleven, and guests leave by ten. The deposit is one month's rent.|Le silence commence à onze heures et les invités partent avant dix heures. La caution est d'un mois de loyer.|Demande comment payer et quand la caution est rendue.|I see. Can I pay the deposit by card, and when will I get it back?
By card is fine, and you get it back when you leave. Here are your keys. Room 214.|La carte convient, et vous la récupérez à votre départ. Voici vos clés. Chambre 214.|Demande où se trouvent la laverie et la cuisine.|Thank you. Could you tell me where the kitchen and the laundry room are?
They are both in the basement. Is everything all right with the room?|Les deux sont au sous-sol. Tout va bien avec la chambre ?|Signale qu'il manque quelque chose.|Almost everything. There doesn't seem to be a desk lamp. Could I have one, please?
Of course, I'll bring you one tomorrow. Welcome, and good night!|Bien sûr, je vous en apporte une demain. Bienvenue, et bonne nuit !`,
  roommate: `Hey! You must be my new roommate. I'm Kuba, from Poland. Nice to meet you!|Salut ! Tu dois être mon nouveau colocataire. Moi c'est Kuba, de Pologne. Enchanté !|Présente-toi simplement.|Hi Kuba, nice to meet you too! I'm from Morocco. I've just arrived.
Morocco, wow! I've never been there. What's it like?|Le Maroc, super ! Je n'y suis jamais allé. C'est comment ?|Décris ton pays en deux ou trois phrases.|It's beautiful and very varied. We have mountains, the desert and a long coast. The food is great too.
I'd love to visit one day. What are you going to study here?|J'aimerais bien y aller un jour. Tu vas étudier quoi ici ?|Parle de tes études.|I'm doing a PhD about coastal risks, and I'll take some GIS courses here.
Sounds interesting. So, are you a morning person or a night owl?|Ça a l'air intéressant. Alors, tu es du matin ou du soir ?|Dis à quelle heure tu te lèves et tu te couches.|I'm more of a morning person. I usually get up at seven and go to bed around eleven.
Good to know! I sometimes play games late. How should we organise the cleaning?|Bon à savoir ! Je joue parfois tard. On s'organise comment pour le ménage ?|Propose une organisation et parle du bruit.|How about taking turns every week? And could you use headphones after eleven, please?
Deal! Do you fancy doing something this weekend?|Ça marche ! Tu veux faire quelque chose ce week-end ?|Propose une sortie.|Sure! We could walk around the city centre and find a good café.
Great idea. I'll ask some friends to join us. See you later!|Bonne idée. Je vais proposer à des amis de venir. À plus tard !`,
  erasmus: `Hello, come in! How can I help you?|Bonjour, entrez ! Comment puis-je vous aider ?|Dis que tu es un nouvel étudiant et que tu veux t'inscrire.|Hello! I'm a new exchange student, and I'd like to register, please.
Welcome! Do you have your documents with you?|Bienvenue ! Avez-vous vos documents avec vous ?|Énumère les documents que tu as.|Yes, I have my passport, my invitation letter and my Learning Agreement.
Thank you. I can't find your insurance certificate. Did you bring it?|Merci. Je ne trouve pas votre attestation d'assurance. L'avez-vous apportée ?|Dis que tu ne l'as pas et demande le délai.|I'm sorry, I don't have it with me. What is the deadline for sending it?
You can email it by Friday. Is there anything else you need today?|Vous pouvez l'envoyer par e-mail avant vendredi. Vous avez besoin d'autre chose aujourd'hui ?|Demande ton certificat d'arrivée.|Yes, please. I need a certificate of arrival for my home university. Could you sign it?
Of course. Are you happy with the courses you chose?|Bien sûr. Êtes-vous satisfait des cours que vous avez choisis ?|Dis que tu veux changer un cours.|Mostly, yes. But two courses overlap, so I'd like to swap one for another.
That's possible. You need to fill in a form and have it signed by both universities.|C'est possible. Il faut remplir un formulaire et le faire signer par les deux universités.|Demande où trouver le formulaire et combien de temps ça prend.|I understand. Where can I find the form, and how long does it usually take?
It's on our website, and it takes about a week. Good luck with your semester!|Il est sur notre site, et ça prend environ une semaine. Bonne chance pour votre semestre !`,
  permit: `Good morning. Do you have an appointment?|Bonjour. Vous avez un rendez-vous ?|Dis l'heure du rendez-vous et ce que tu demandes.|Good morning. Yes, at ten o'clock. I'd like to apply for a residence permit.
All right. On what grounds are you applying?|Bien. Pour quel motif faites-vous la demande ?|Explique que tu es étudiant.|I'm an exchange student. I'm staying here until the end of July.
I need your passport, your letter of acceptance and proof of address.|Il me faut votre passeport, votre lettre d'acceptation et un justificatif de domicile.|Donne les documents et vérifie s'il faut l'original.|Here they are. Do you need the originals, or are copies enough?
I'll keep the copies. Have you got your health insurance?|Je garde les copies. Avez-vous votre assurance maladie ?|Réponds et propose de montrer le document.|Yes, I have. Here is the certificate. It is valid until August.
Good. Please fill in this form and sign it at the bottom.|Bien. Remplissez ce formulaire et signez en bas, s'il vous plaît.|Demande d'expliquer un mot du formulaire.|Of course. Excuse me, what does this word mean? I'm not sure what to write here.
That is your address in Romania. You can pay the fee over there.|C'est votre adresse en Roumanie. Vous pouvez payer les frais là-bas.|Demande quand et comment récupérer la carte.|Thank you. When will the card be ready, and how will I know?
In about thirty days. We will send you a message. Goodbye!|Dans une trentaine de jours. Nous vous enverrons un message. Au revoir !`,
  bank: `Good afternoon. What can I do for you?|Bonjour. Que puis-je faire pour vous ?|Dis que tu veux ouvrir un compte.|Good afternoon. I'd like to open a student account, please.
Certainly. What will you mainly use the account for?|Certainement. À quoi va surtout vous servir ce compte ?|Parle de ta bourse et de tes dépenses.|I need it to receive my scholarship in euros and to pay for everyday things.
Then you may need an account in euros and one in lei.|Alors il vous faut peut-être un compte en euros et un en lei.|Demande s'il y a des frais.|That sounds good. Are there any monthly fees for the two accounts?
It's free for students under thirty. Would you like a bank card?|C'est gratuit pour les étudiants de moins de trente ans. Voulez-vous une carte ?|Accepte et demande si elle marche à l'étranger.|Yes, please. Can I use it abroad and online?
Yes, everywhere. I need your passport and your address here.|Oui, partout. Il me faut votre passeport et votre adresse ici.|Donne les informations.|Here is my passport. I live in a student dormitory, and this is the address.
Thank you. Do you have any other questions?|Merci. Avez-vous d'autres questions ?|Demande combien de temps prend un virement.|Yes, one more. How long does a transfer from Morocco take?
Usually two or three working days. Your card will arrive next week. Have a good day!|En général deux ou trois jours ouvrés. Votre carte arrivera la semaine prochaine. Bonne journée !`,
  professor: `Come in, please! It's good to finally meet you. How was your journey?|Entrez, je vous en prie ! Ravi de vous rencontrer enfin. Comment s'est passé votre voyage ?|Remercie et réponds en deux phrases.|Thank you for making time to see me. The journey was long, but everything went well.
Tell me a little about your background.|Parlez-moi un peu de votre parcours.|Résume tes études.|I have a Master's degree in coastal engineering, and I started my PhD last year. I mainly work with GIS.
And what is your research about?|Et sur quoi portent vos recherches ?|Explique ton sujet en deux phrases.|I study cliffs and floods along the Moroccan coast. My aim is to build a map of the areas at risk.
Interesting. What would you like to achieve during your stay here?|Intéressant. Qu'aimeriez-vous accomplir pendant votre séjour ?|Donne un ou deux objectifs précis.|My main objective is to improve my skills in spatial modelling. I'd also like to write a paper.
That is ambitious for five months. How would you organise your time?|C'est ambitieux pour cinq mois. Comment organiseriez-vous votre temps ?|Propose un plan simple.|I'd spend the first two months on the data and the model, and the rest on writing.
That makes sense. How often should we meet?|C'est logique. À quelle fréquence devrions-nous nous voir ?|Propose un rythme et une prochaine date.|Would it be possible to meet every two weeks? I could send you a short plan before Monday.
Perfect. Send me your plan, and we'll talk again next week. Welcome to the team!|Parfait. Envoyez-moi votre plan, et nous en reparlerons la semaine prochaine. Bienvenue dans l'équipe !`,
  thesis: `Welcome, everyone. Our next speaker will present a thesis in two minutes. The floor is yours!|Bienvenue à tous. Notre prochain intervenant va présenter sa thèse en deux minutes. À vous !|Salue, présente-toi et annonce ton sujet.|Good morning, everyone. I'm a PhD student from Morocco, and my research looks at risks along the coast.
Please go on. Why does this problem matter?|Continuez. Pourquoi ce problème est-il important ?|Explique qui est touché et pourquoi.|It matters because many people live and work close to the cliffs, and rockfalls are becoming more frequent.
And how do you study it? What data do you use?|Et comment l'étudiez-vous ? Quelles données utilisez-vous ?|Cite tes données et tes méthodes simplement.|I combine satellite images, field surveys and rainfall data. Then I analyse everything in a GIS.
What have you found so far?|Qu'avez-vous trouvé jusqu'à présent ?|Donne un premier résultat avec prudence.|The first results suggest that steep slopes and heavy rain explain most of the collapses.
Thank you. I have a question. How reliable is your map?|Merci. J'ai une question. Votre carte est-elle fiable ?|Reconnais une limite et dis comment tu vérifies.|That's a good question. I compare it with past events, but the data are still limited.
And who will use your results?|Et qui utilisera vos résultats ?|Dis à qui ça sert et conclus.|I hope local authorities will use them to protect people. Thank you for your attention.
Thank you for this clear presentation. Let's give our speaker a round of applause!|Merci pour cette présentation claire. Applaudissons notre intervenant !`,
  gisclass: `Good morning! Today we are combining several layers to find areas at risk. Has anyone done this before?|Bonjour ! Aujourd'hui, nous combinons plusieurs couches pour trouver les zones à risque. Quelqu'un l'a déjà fait ?|Parle de ton expérience.|Yes, I have. I combined slope and land use for a flood map last year.
Great. In a weighted overlay, each layer gets a different importance. Is that clear?|Très bien. Dans une superposition pondérée, chaque couche reçoit une importance différente. C'est clair ?|Demande de réexpliquer un point.|Almost. Could you go over the weights again? How do you choose them?
You can ask experts, or compare with past events. Now open the project. Is everything working?|Vous pouvez interroger des experts ou comparer avec des événements passés. Ouvrez le projet. Tout fonctionne ?|Décris un problème à l'écran.|I have a small problem. My two layers are not lining up.
Hmm. What do you think the reason is?|Hum. À votre avis, quelle est la raison ?|Donne ton hypothèse.|I think they use different coordinate systems. Should I reproject one of them?
Exactly. Well done. Which method would you choose for your own study area?|Exactement. Bravo. Quelle méthode choisiriez-vous pour votre propre zone d'étude ?|Choisis et justifie.|I'd choose a weighted overlay because it is simple, and local authorities can understand it.
Good point. Does anyone have a last question?|Bonne remarque. Une dernière question ?|Pose une question sur le devoir à rendre.|Yes, please. When is the assignment due, and can we use our own data?
It's due next Monday, and using your own data is a great idea. See you next week!|C'est pour lundi prochain, et utiliser vos données est une excellente idée. À la semaine prochaine !`,
  groupwork: `Hi! So we need to map the floods. I think we should use optical images. What about you?|Salut ! On doit cartographier les inondations. Je pense qu'on devrait utiliser des images optiques. Et toi ?|Donne ton avis poliment.|Hi! I see your point, but it was cloudy during the flood. How about using radar images instead?
Radar is harder to read, though. Are you sure?|Le radar est plus difficile à lire, quand même. Tu es sûr ?|Justifie ton choix.|It is, but radar can see through clouds, and the images are free. I can help with the filtering.
OK, that's convincing. Where do we get the data?|D'accord, c'est convaincant. Où trouve-t-on les données ?|Propose une source.|We can download Sentinel images. I've already used them for my own research.
Good. How shall we divide the work?|Bien. Comment on se répartit le travail ?|Propose un partage des tâches.|I'll take care of the images, and you could prepare the maps. Maybe we can write the report together.
Fine with me. When should we finish?|Ça me va. On doit finir quand ?|Fixe une date limite.|Let's finish the maps by Thursday, so we have the weekend to write.
I'm quite busy this week. Can we make it Friday?|Je suis assez pris cette semaine. On peut dire vendredi ?|Accepte et propose un point rapide.|No problem, Friday is fine. Shall we have a quick call on Wednesday?
Perfect, let's do that. Thanks for your help!|Parfait, faisons comme ça. Merci pour ton aide !`,
  market: `Hello! Are you looking for something?|Bonjour ! Vous cherchez quelque chose ?|Demande où se trouve un produit.|Hello! Yes, where can I find the rice and the olive oil, please?
Aisle four, on the left. Anything else?|Allée quatre, à gauche. Autre chose ?|Demande si un produit contient de la viande de porc.|Thank you. Could you tell me if this soup contains any pork?
Let me check the label. No, it's only vegetables. Do you need bread as well?|Je regarde l'étiquette. Non, il n'y a que des légumes. Vous voulez aussi du pain ?|Réponds et demande si le pain est frais.|Yes, please. Is this bread fresh? When was it baked?
It was baked this morning. The checkout is over there.|Il a été cuit ce matin. La caisse est là-bas.|Remercie, puis salue la caissière.|Great, I'll take one. Thank you for your help!
Hi! That's sixty-two lei. Do you need a bag?|Bonjour ! Ça fait soixante-deux lei. Vous voulez un sac ?|Réponds et demande à payer par carte.|No, thanks, I have my own bag. Can I pay by card?
Of course. Just tap here. Would you like the receipt?|Bien sûr. Posez-la ici. Voulez-vous le ticket ?|Réponds poliment.|Yes, please. Have a nice day!
Here you are. Have a nice day too!|Le voici. Bonne journée à vous aussi !`,
  doctor: `Hello, please sit down. What seems to be the problem?|Bonjour, asseyez-vous. Qu'est-ce qui vous amène ?|Décris tes symptômes.|Hello, doctor. I have a sore throat, and I've been coughing a lot.
I see. When did it start?|Je vois. Quand est-ce que ça a commencé ?|Dis depuis quand.|It started three days ago, and it has got worse since yesterday.
Have you had a fever?|Avez-vous eu de la fièvre ?|Réponds avec un détail.|A little, last night. I also felt very tired this morning.
Are you taking any medicine at the moment?|Prenez-vous des médicaments en ce moment ?|Dis si tu prends quelque chose et si tu as une allergie.|No, nothing. And I don't have any allergies.
Let me have a look. It's probably just a bad cold. Drink a lot and rest.|Laissez-moi regarder. C'est sûrement un gros rhume. Buvez beaucoup et reposez-vous.|Demande si tu peux aller en cours.|All right. Can I go to class tomorrow, or should I stay at home?
Stay at home for two days, and come back if the fever doesn't go down.|Restez chez vous deux jours, et revenez si la fièvre ne baisse pas.|Répète les consignes pour vérifier.|So I should rest for two days, drink a lot, and come back if I still have a fever, right?
Exactly. Get well soon!|Exactement. Bon rétablissement !`,
  transport: `Hi! You look a bit lost. Can I help you?|Bonjour ! Vous avez l'air un peu perdu. Je peux vous aider ?|Demande quel tram va à l'université.|Yes, thank you! Does this tram go to the university?
No, this one goes the other way. You need the stop across the street.|Non, celui-ci va dans l'autre sens. Il vous faut l'arrêt d'en face.|Demande le numéro du tram et où descendre.|Oh, I see. Which tram should I take, and where do I get off?
Take number two and get off at the fourth stop. Do you have a ticket?|Prenez le numéro deux et descendez au quatrième arrêt. Vous avez un ticket ?|Demande où acheter un ticket.|Not yet. Where can I buy one? Can I pay on the tram?
There's a machine at the stop, and you can also use an app. Are you a student?|Il y a une machine à l'arrêt, et vous pouvez aussi utiliser une application. Vous êtes étudiant ?|Réponds et demande s'il existe un abonnement.|Yes, I am. Is there a monthly pass for students?
Yes, and it's much cheaper. You need your student card. Where are you from?|Oui, et c'est bien moins cher. Il faut votre carte d'étudiant. Vous venez d'où ?|Dis d'où tu viens et depuis quand tu es là.|I'm from Morocco. I arrived last week, so everything is new to me.
Welcome! So, do you remember the way?|Bienvenue ! Alors, vous vous souvenez du chemin ?|Répète le trajet.|I cross the street, take tram number two and get off at the fourth stop. Is that right?
Perfect! Enjoy your time in Timișoara!|Parfait ! Profitez bien de Timișoara !`,
  friends: `Hi there! Is this seat free? I'm Lucía, from Spain.|Salut ! Cette place est libre ? Moi c'est Lucía, d'Espagne.|Réponds et présente-toi.|Yes, of course, have a seat! I'm from Morocco. Nice to meet you, Lucía.
Nice to meet you! So what brings you to Timișoara?|Enchantée ! Alors, qu'est-ce qui t'amène à Timișoara ?|Explique pourquoi tu es là.|I'm here for a semester. I'm doing a PhD, and I wanted to work with a team here. What about you?
I'm studying architecture. What do you do when you're not working?|J'étudie l'architecture. Tu fais quoi quand tu ne travailles pas ?|Parle de tes loisirs.|I like walking by the sea and taking photos. Here I'd like to explore the old town.
Oh, I love taking photos too! Have you tried the food here yet?|Oh, moi aussi j'adore la photo ! Tu as déjà goûté la cuisine d'ici ?|Raconte, ou parle d'un plat marocain.|Not much yet. I miss tajine already! It's a slow-cooked dish with vegetables and spices.
That sounds delicious. Could you cook it for us one day?|Ça a l'air délicieux. Tu pourrais nous en préparer un jour ?|Propose une soirée cuisine.|Sure! We could have an international dinner. Everyone brings a dish from home.
I love that idea! How can I reach you?|J'adore cette idée ! Comment je peux te joindre ?|Propose d'échanger vos contacts et une date.|Let me give you my number. How about next Saturday evening?
Saturday is perfect. See you there!|Samedi, c'est parfait. À samedi !`
};

// Free conversation: six questions are drawn each time.
const CHAT = `How was your day? Tell me about it.|Comment s'est passée ta journée ? Raconte.|Raconte deux choses que tu as faites.|It was quite busy. I worked on my thesis this morning, and then I met a friend.
What are you working on at the moment?|Sur quoi travailles-tu en ce moment ?|Parle d'une tâche en cours.|I'm preparing some maps for my supervisor. It takes a lot of time, but I enjoy it.
What did you do last weekend?|Qu'as-tu fait le week-end dernier ?|Utilise le passé.|I stayed at home on Saturday, and on Sunday I went to the beach with my family.
If you could travel anywhere, where would you go?|Si tu pouvais voyager n'importe où, où irais-tu ?|Utilise « I would go to… because… ».|I would go to Iceland because I'd love to see the volcanoes and the cliffs.
What is something you learned recently?|Qu'as-tu appris récemment ?|Donne un exemple concret.|I learned how to filter radar images. It was difficult at first, but now I understand it.
Do you prefer working in the morning or at night?|Tu préfères travailler le matin ou la nuit ?|Choisis et justifie.|I prefer the morning because it's quiet and I can concentrate better.
What do you miss when you are away from home?|Qu'est-ce qui te manque quand tu es loin de chez toi ?|Parle de la famille, de la cuisine…|I miss my family and my mother's cooking, especially on Fridays.
Can you describe your town to me?|Tu peux me décrire ta ville ?|Taille, ambiance, un lieu que tu aimes.|It's a small town not far from the sea. It's friendly, and there is a big market once a week.
What is the best advice you have ever received?|Quel est le meilleur conseil que tu aies reçu ?|Donne le conseil et qui te l'a donné.|My teacher told me to start with small steps. It helps me when I have a big project.
What worries you about living abroad?|Qu'est-ce qui t'inquiète dans la vie à l'étranger ?|Donne une inquiétude et une solution.|I'm a bit worried about the paperwork, but I think people will help me.
What kind of music do you listen to?|Quel genre de musique écoutes-tu ?|Parle d'un style ou d'un artiste.|I listen to a lot of Amazigh music. It reminds me of home when I'm working.
Tell me about a problem you solved this month.|Parle-moi d'un problème que tu as réglé ce mois-ci.|Problème, action, résultat.|My computer stopped working, so I borrowed one and saved all my files online.
What are your plans for next year?|Quels sont tes projets pour l'année prochaine ?|Utilise « I'm going to… » ou « I'd like to… ».|I'm going to finish my fieldwork, and I'd like to publish my first paper.
Who is a person you admire, and why?|Quelle personne admires-tu, et pourquoi ?|Une personne et deux raisons.|I admire my father because he works hard and always stays calm.
What do you usually cook?|Que cuisines-tu d'habitude ?|Un plat et comment tu le prépares.|I usually cook vegetables with chicken. I add some spices and let it cook slowly.
Is social media a good thing for students?|Les réseaux sociaux sont-ils une bonne chose pour les étudiants ?|Un avantage, un inconvénient, ton avis.|It depends. It's useful for staying in touch, but it can waste a lot of time.
What would you change in your university?|Que changerais-tu dans ton université ?|Utilise « I would… ».|I would open the library in the evening, because many students need a quiet place.
How do you relax after a hard day?|Comment te détends-tu après une dure journée ?|Une ou deux habitudes.|I go for a walk, and then I drink some tea with my friends.`;

// One clear example for each 60-second topic, in the same order as TALKS.
const TALK_MODELS = [
  'I study the coast of my region. In some places the cliffs are falling, and in others there are floods. I use maps and satellite images to find the areas at risk. This is useful because people can then build houses in safer places.',
  'I would like to talk about a small beach near Agadir. It is long and quiet, with high cliffs behind it. Fishermen work there early in the morning. In recent years, the beach has become narrower, and some paths are closed.',
  'I chose Timișoara because the university has good courses in GIS. I expect to learn new methods and to meet people from other countries. I am a little worried about the cold, but I think I will get used to it.',
  'Last month we went to a cliff near the sea. We left early and carried a lot of equipment. In the afternoon it started to rain, so we had to stop. I learned that you should always check the weather first.',
  'I usually get up at seven and have breakfast with my family. Then I work on my thesis until lunch. In the afternoon I answer emails or read papers. If I could change one thing, I would do more sport.',
  'GIS means geographic information system. Imagine several transparent maps, one for roads, one for rivers and one for houses. You put them on top of each other. Then you can see, for example, which houses are too close to a river.',
  'Two weeks ago I lost a file with three days of work. First I looked everywhere, and then I asked a colleague. He found an older copy on the server. Since then, I have saved my work twice a day.',
  'When I work alone, I can concentrate and decide quickly. When I work in a team, I get more ideas. For writing I prefer to be alone, but for fieldwork a team is much better, because it is safer.',
  'One dish I love is couscous. It is made with semolina, vegetables and meat, and it takes several hours to cook. In my family we eat it on Fridays, all together around one big plate.',
  'A hazard is something dangerous that can happen, such as a rockfall. A risk also depends on people. If a rock falls on an empty beach, there is a hazard but little risk. If the beach is full, the risk is high.',
  'In my first week I will register at the university and get my student card. I will also apply for a residence permit. After that, I would like to visit the city centre and meet my roommate.',
  'I would like to talk about my first supervisor. She was patient, and she always gave me clear advice. When my results were bad, she told me to try again. Thanks to her, I learned not to give up.',
  'In my opinion, people should not build very close to the sea. First, the coast is moving. Second, repairs are expensive. However, small wooden buildings for fishermen could be allowed, because they need them for their work.',
  'After my PhD I would like to work on coastal protection. I could join a university or a public agency. I would like to stay in Morocco because we have a long coast and a lot of work to do.'
];

const EMAIL_MODELS = {
  intro: 'Subject: Introduction and first meeting\n\nDear Professor Popescu,\n\nMy name is … and I am a PhD student in geosciences from Morocco. I will be joining your department as an exchange student from March to July.\n\nMy research focuses on coastal risks, and I would be very interested in your work on GIS.\n\nWould it be possible to meet during my first week? I am available on any day.\n\nThank you for your time. I look forward to meeting you.\n\nKind regards,',
  housing: 'Subject: Room from February to July\n\nDear Sir or Madam,\n\nI am an exchange student, and I would like to enquire about a room in a dormitory from 22 February to the end of July.\n\nCould you please tell me the monthly price, what is included and how I can book a room?\n\nI would also like to know whether a deposit is required.\n\nThank you in advance for your help.\n\nKind regards,',
  agreement: 'Subject: Change to my Learning Agreement\n\nDear Ms Ionescu,\n\nI have just learned that the course "Spatial Analysis" has been cancelled this semester.\n\nWould it be possible to replace it with "Remote Sensing", which is also worth six credits?\n\nCould you please tell me which form I need to fill in and who has to sign it?\n\nThank you for your help.\n\nKind regards,',
  followup: 'Subject: Following up on my email of 5 January\n\nDear Professor Popescu,\n\nI am following up on my email of 5 January about a possible meeting. I understand that you are very busy.\n\nI would be grateful if you could let me know whether you are available next week. A short call would also be fine.\n\nThank you for your time.\n\nKind regards,',
  data: 'Subject: Access to your elevation data\n\nDear Dr Silva,\n\nI came across your paper on coastal cliffs, and I found it very useful for my own research.\n\nI was wondering whether you could share the elevation model of the study area. I would use it only for my thesis, and I would of course cite your work.\n\nPlease let me know if you need more information.\n\nThank you in advance.\n\nKind regards,',
  absence: 'Subject: Absence on Tuesday 9 March\n\nDear Professor Marin,\n\nI am afraid I will not be able to attend the class on Tuesday, because I have an appointment for my residence permit.\n\nCould you please tell me how I can catch up? I will ask a classmate for the notes, and I can hand in the exercise on Thursday.\n\nI apologise for the inconvenience.\n\nKind regards,',
  feedback: 'Subject: Draft of my first chapter\n\nDear Professor Popescu,\n\nPlease find attached the first draft of my chapter on coastal hazards.\n\nI would particularly welcome your comments on the method and on the structure of the second part.\n\nIf possible, could you send me your feedback by 20 April? I would like to submit the chapter at the end of the month.\n\nThank you very much for your help.\n\nKind regards,',
  thanks: 'Subject: Thank you for our meeting\n\nDear Professor Popescu,\n\nThank you for taking the time to meet me yesterday. Our discussion was very helpful.\n\nAs agreed, I will first check the rainfall data, and then I will send you a new version of the map before 15 March.\n\nPlease let me know if I have forgotten anything.\n\nI look forward to our next meeting.\n\nKind regards,'
};

// Same order as REWRITES
const REWRITE_MODELS = [
  'This study aims to map the areas exposed to flooding.', 'The results show that shoreline retreat has accelerated since 2010.', 'Despite the lack of data, we were able to estimate the flow rates.',
  'Most of the cliffs are made of soft rock.', 'This method is more reliable than those used previously.', 'Few studies have been carried out on this part of the coast.',
  'The images were corrected before being classified.', 'Slope largely explains the distribution of rockfalls.', 'We assume that heavy rainfall triggers the landslides.',
  'One limitation of this work is the short time series.', 'These results are consistent with those obtained in Portugal.', 'Further research is needed to confirm this hypothesis.',
  'The finer the resolution, the longer the computing time.', 'Dunes play a protective role against storms.', 'The model slightly overestimates the flooded areas.'
];

CLIPS.push(
  { title: 'A voicemail', lines: ["Hi, it's Ana from the student office. Your card is ready, but we close at two today because of a meeting. If you can't make it, come tomorrow between nine and four. And don't forget to bring a photo."], q: [['Why does the office close early?', 'There is a meeting', 'It is a holiday', 'Ana is ill'], ['What should you bring?', 'A photo', 'Your passport', 'Some cash']] },
  { title: 'Lab instructions', lines: ["Before you start, save the project in your own folder, not on the desktop, because the computers are cleaned every night. Then open the elevation model and calculate the slope. If the result looks strange, check the units first."], q: [['Why should you not save on the desktop?', 'The files are deleted at night', 'It is too slow', 'The teacher cannot see it'], ['What should you check if the result looks strange?', 'The units', 'The colours', 'The folder name']] },
  { title: 'A change of plan', lines: ["Listen, the museum is closed on Mondays, so I was thinking we could go up the tower instead and have lunch by the river. It's supposed to be sunny until four. Shall we meet at half past eleven in front of the cathedral?"], q: [['Why can they not go to the museum?', 'It is closed on Mondays', 'It is too expensive', 'It is too far'], ['When do they want to meet?', '11:30', '12:30', '4:00']] },
  { title: 'Weather report', lines: ["Strong winds are expected along the coast tonight, with waves of up to five metres. People are advised to stay away from beaches and cliff paths until tomorrow afternoon. Conditions should improve on Thursday."], q: [['What are people advised to do?', 'Stay away from the beaches', 'Stay at home until Thursday', 'Close their windows'], ['When should conditions improve?', 'On Thursday', 'Tonight', 'Next week']] },
  { title: 'A classmate needs help', lines: ["Could you do me a favour? I missed yesterday's lecture because my train was cancelled. Would you mind sending me your notes? In return, I can help you with the statistics exercise, I've already finished it."], q: [['Why did he miss the lecture?', 'His train was cancelled', 'He was asleep', 'He was at the doctor'], ['What does he offer in return?', 'Help with statistics', 'Lunch', 'His own notes']] },
  { title: 'Flood warning system', lines: ["The system is quite simple. Sensors measure the water level every ten minutes. When it rises too fast, a message is sent to the town hall and to people living nearby. Last spring, it gave residents almost an hour to leave their homes."], q: [['How often is the water level measured?', 'Every ten minutes', 'Every hour', 'Once a day'], ['How much time did residents have last spring?', 'Almost an hour', 'Ten minutes', 'A whole day']] },
  { title: 'Feedback on a talk', lines: ["Your slides were clear, and I liked the example at the beginning. You did speak a little fast, though, especially in the middle. Next time, pause after each figure and tell us what we should look at."], q: [['What was the problem?', 'The speaker talked too fast', 'The slides were unclear', 'There was no example'], ['What is the advice?', 'Pause after each figure', 'Use more slides', 'Speak louder']] },
  { title: 'Renting a room', lines: ["The room is available from the first of March. It's three hundred euros a month, and that covers water and internet, but not electricity. I'm asking for one month's deposit. You'd be sharing the kitchen with two other students."], q: [['What is not included in the price?', 'Electricity', 'Water', 'Internet'], ['How many people will share the kitchen with you?', 'Two', 'One', 'Three']] }
);

QUESTIONS.push(
  ['A2', 'She ___ to the library every Tuesday.', 'goes', 'go', 'going', "Présent simple, he/she/it : -es.", 'agreement'],
  ['A2', 'I was born ___ 1999.', 'in', 'on', 'at', "Année : in.", 'preposition'],
  ['A2', 'We have ___ bread. Can you buy some?', 'no', 'not', 'none', "No + nom.", 'vocabulary'],
  ['A2', '___ is the station? It is next to the park.', 'Where', 'When', 'Who', "Lieu : where.", 'vocabulary'],
  ['B1', 'I have ___ finished my report, so I can help you.', 'already', 'yet', 'ago', "Déjà : already, entre have et le participe.", 'vocabulary'],
  ['B1', 'You should ___ a doctor.', 'see', 'to see', 'seeing', "Après should : base verbale.", 'word form'],
  ['B1', 'I have been learning English ___ ten years.', 'for', 'since', 'during', "Durée : for.", 'preposition'],
  ['B1', 'He is responsible ___ the field equipment.', 'for', 'of', 'to', "Responsible for.", 'preposition'],
  ['B1', 'Can you explain ___ how this tool works?', 'to me', 'me', 'for me', "Explain something to someone.", 'preposition'],
  ['B1', 'The train ___ when we arrived, so we waited an hour for the next one.', 'had left', 'leaves', 'has left', "Action antérieure dans le passé : past perfect.", 'tense'],
  ['B1', 'I ___ my keys. Can you help me find them?', 'have lost', 'lose', 'was losing', "Résultat présent : present perfect.", 'tense'],
  ['B1', 'We should meet ___ Monday morning.', 'on', 'in', 'at', "Jour : on.", 'preposition'],
  ['B1', 'There are ___ people in this room.', 'too many', 'too much', 'too', "Dénombrable : too many.", 'vocabulary'],
  ['B1', 'She asked me ___ I was from Morocco.', 'if', 'that', 'what', "Question indirecte oui/non : if.", 'word order'],
  ['B2', 'I would rather you ___ me before Friday.', 'called', 'call', 'will call', "Would rather + sujet + prétérit.", 'tense'],
  ['B2', 'The road is closed ___ the landslide.', 'because of', 'because', 'although', "Because of + nom.", 'vocabulary'],
  ['B2', 'She is one of the few researchers ___ data are freely available.', 'whose', 'who', 'which', "Possession : whose.", 'pronoun'],
  ['B2', 'You ___ have told me earlier; now it is too late.', 'should', 'must', 'can', "Reproche : should have + participe.", 'vocabulary'],
  ['B2', 'This area is prone ___ flooding.', 'to', 'of', 'for', "Prone to.", 'preposition'],
  ['B2', 'The meeting has been put ___ until next week.', 'off', 'out', 'up', "Put off = reporter.", 'vocabulary'],
  ['B2', 'No sooner had we arrived ___ it started to rain.', 'than', 'when', 'that', "No sooner… than.", 'vocabulary'],
  ['C1', 'The results are, ___ best, inconclusive.', 'at', 'in', 'for', "At best = au mieux.", 'preposition'],
  ['C1', 'The report fails to take ___ account the tides.', 'into', 'in', 'on', "Take into account.", 'preposition'],
  ['C1', 'Such ___ the damage that the road was closed for a month.', 'was', 'were', 'had', "Such en tête : inversion.", 'word order']
);
