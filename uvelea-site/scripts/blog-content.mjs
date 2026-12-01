// Journal UVELEA — 5 articles (ar / fr / en).
// Copy rules (fiche produit §4): comfort, relaxation, care, fresher look, beauty
// routine. Never "treats / cures / removes dark circles or wrinkles", no disease,
// no figures on results, always "red light", never "UV", no EMS / micro-current.
// General well-being tips only; anything persistent → see a professional.

export const ARTICLES = [
  {
    slug: 'yeux-fatigues-ecrans',
    image: 'uvelea-eye-k4-regard.webp',
    date: '2026-12-01',
    minutes: 4,
    ar: {
      title: 'عيون متعبة من الشاشات: لماذا، وكيف تمنحينها استراحة حقيقية؟',
      excerpt: 'الهاتف، الحاسوب، التلفاز… عيوننا لا ترتاح تقريباً. إليكِ عادات بسيطة تخفف ثقل يوم طويل أمام الشاشات.',
      sections: [
        { h: 'لماذا نحسّ بثقل في العينين مساءً؟', p: ['حين نركّز على شاشة قريبة لساعات، ننسى أن نرمش ونبقى على نفس المسافة طوال الوقت. النتيجة: إحساس بالجفاف والثقل والتعب في نهاية اليوم، خاصة حول العينين.'] },
        { h: 'قاعدة 20-20-20', p: ['كل 20 دقيقة، انظري إلى شيء بعيد (حوالي 6 أمتار) لمدة 20 ثانية. هي نصيحة يكررها كثير من المختصين لأنها بسيطة وتريح النظر.'] },
        { h: 'عادات صغيرة تصنع الفرق', list: ['اضبطي إضاءة الشاشة على إضاءة الغرفة.', 'ابعدي الشاشة بطول ذراعك تقريباً.', 'تذكّري أن ترمشي، واشربي الماء خلال اليوم.', 'أطفئي الهاتف قبل النوم بقليل.'] },
        { h: 'لحظة راحة في آخر اليوم', p: ['بعد يوم طويل، خصّصي بضع دقائق لعينيك: أغمضيهما، وضعي لصقات UVELEA Eye تحت العينين. الضوء الأحمر الناعم والاهتزاز اللطيف بثلاث مستويات يمنحانكِ لحظة استرخاء حقيقية، بلا أسلاك.'] },
      ],
      note: 'إذا استمر الانزعاج أو احمرار العينين، استشيري طبيب العيون. UVELEA Eye منتج للعناية والاسترخاء، ليس جهازاً طبياً.',
    },
    fr: {
      title: 'Yeux fatigués par les écrans : pourquoi, et comment leur offrir une vraie pause ?',
      excerpt: 'Téléphone, ordinateur, télé… nos yeux ne se reposent presque jamais. Voici des gestes simples pour alléger une longue journée d’écrans.',
      sections: [
        { h: 'Pourquoi ce regard lourd en fin de journée ?', p: ['Quand on fixe un écran proche pendant des heures, on cligne moins et on garde la même distance tout le temps. Résultat : une sensation de sécheresse, de lourdeur et de fatigue le soir, surtout autour des yeux.'] },
        { h: 'La règle des 20-20-20', p: ['Toutes les 20 minutes, regardez quelque chose de loin (environ 6 mètres) pendant 20 secondes. Un conseil souvent donné par les spécialistes, simple et reposant.'] },
        { h: 'Les petits gestes qui changent tout', list: ['Réglez la luminosité de l’écran sur celle de la pièce.', 'Placez l’écran à environ une longueur de bras.', 'Pensez à cligner des yeux et buvez de l’eau dans la journée.', 'Posez le téléphone un peu avant de dormir.'] },
        { h: 'Un vrai moment de détente le soir', p: ['Après une longue journée, accordez quelques minutes à vos yeux : fermez-les et posez les patchs UVELEA Eye sous les yeux. La lumière rouge douce et la vibration légère, sur 3 niveaux, vous offrent une vraie pause, sans fil.'] },
      ],
      note: 'Si la gêne ou la rougeur persiste, consultez un ophtalmologue. UVELEA Eye est un produit de soin et de détente, pas un dispositif médical.',
    },
    en: {
      title: 'Tired eyes from screens: why it happens and how to give them a real break',
      excerpt: 'Phone, laptop, TV… our eyes barely rest. Simple habits to lighten a long day of screens.',
      sections: [
        { h: 'Why do eyes feel heavy in the evening?', p: ['Staring at a close screen for hours, we blink less and keep the same distance all day. The result: a dry, heavy, tired feeling by the evening, especially around the eyes.'] },
        { h: 'The 20-20-20 rule', p: ['Every 20 minutes, look at something far away (about 6 metres) for 20 seconds. A tip specialists often give because it is simple and restful.'] },
        { h: 'Small habits that make a difference', list: ['Match screen brightness to the room.', 'Keep the screen about an arm’s length away.', 'Remember to blink, and drink water during the day.', 'Put the phone down a little before bed.'] },
        { h: 'A real moment of calm at night', p: ['After a long day, give your eyes a few minutes: close them and place the UVELEA Eye patches under your eyes. Soft red light and gentle vibration, on 3 levels, give you a real, wireless break.'] },
      ],
      note: 'If discomfort or redness persists, see an eye doctor. UVELEA Eye is a care and relaxation product, not a medical device.',
    },
  },
  {
    slug: 'rituel-du-soir',
    image: 'uvelea-eye-k5-chambre.webp',
    date: '2026-12-01',
    minutes: 4,
    ar: {
      title: 'كيف تصنعين طقساً مسائياً يساعدكِ على الاسترخاء بعد يوم طويل؟',
      excerpt: 'العمل، البيت، الطريق… ثم يأتي الليل ولا نعرف كيف نفصل. طقس مسائي بسيط يمكن أن يغيّر نهاية يومكِ.',
      sections: [
        { h: 'لماذا نحتاج إلى طقس مسائي؟', p: ['الانتقال المفاجئ من الضغط إلى النوم صعب. تكرار نفس الخطوات الهادئة كل مساء يرسل إشارة بسيطة: انتهى اليوم، حان وقت الراحة.'] },
        { h: 'خمس خطوات لطقس هادئ', list: ['خففي الإضاءة وأبعدي الهاتف.', 'حضّري مشروباً دافئاً بلا كافيين.', 'نظّفي وجهكِ وضعي كريم محيط العين المفضل لديكِ.', 'خذي بضع دقائق لكِ وحدكِ، والعينان مغمضتان.', 'رتّبي ما تحتاجينه للغد لتنامي بذهن مرتاح.'] },
        { h: 'UVELEA Eye في قلب طقسكِ', p: ['بعد كريم العين، ضعي اللصقتين تحت عينيكِ واختاري المستوى 1 للبداية. ضوء أحمر ناعم واهتزاز لطيف، ثم يتوقف الجهاز تلقائياً. أعيدي اللصقتين إلى علبتهما المعدنية لتُشحنا للمرة القادمة.'] },
        { h: 'الاستمرارية أهم من المدة', p: ['ليس المطلوب ساعة كاملة: بضع دقائق كل مساء تكفي ليصبح هذا الوقت موعداً تنتظرينه.'] },
      ],
      note: 'استعملي UVELEA Eye والعينان مغمضتان، ولا تنظري إلى الضوء مباشرة.',
    },
    fr: {
      title: 'Comment créer un rituel du soir pour décompresser après une longue journée ?',
      excerpt: 'Travail, maison, trajets… puis la nuit arrive et on n’arrive pas à couper. Un rituel simple peut changer la fin de votre journée.',
      sections: [
        { h: 'Pourquoi un rituel du soir ?', p: ['Passer d’un coup du stress au sommeil, c’est difficile. Répéter les mêmes gestes calmes chaque soir envoie un signal simple : la journée est finie, place au repos.'] },
        { h: 'Cinq étapes pour un soir apaisé', list: ['Baissez la lumière et éloignez le téléphone.', 'Préparez une boisson chaude sans caféine.', 'Nettoyez votre visage et appliquez votre crème contour des yeux.', 'Prenez quelques minutes rien que pour vous, yeux fermés.', 'Préparez vos affaires du lendemain pour dormir l’esprit léger.'] },
        { h: 'UVELEA Eye au cœur du rituel', p: ['Après la crème, posez les deux patchs sous les yeux et commencez au niveau 1. Lumière rouge douce, vibration légère, puis arrêt automatique. Replacez les patchs dans leur étui en métal : ils se rechargent pour la prochaine fois.'] },
        { h: 'La régularité compte plus que la durée', p: ['Pas besoin d’une heure : quelques minutes chaque soir suffisent pour que ce moment devienne un rendez-vous que vous attendez.'] },
      ],
      note: 'Utilisez UVELEA Eye les yeux fermés et ne regardez pas la lumière directement.',
    },
    en: {
      title: 'How to build an evening ritual to unwind after a long day',
      excerpt: 'Work, home, commuting… then night comes and we can’t switch off. A simple ritual can change how your day ends.',
      sections: [
        { h: 'Why an evening ritual?', p: ['Going straight from stress to sleep is hard. Repeating the same calm steps every evening sends a simple signal: the day is over, time to rest.'] },
        { h: 'Five steps to a calmer evening', list: ['Dim the lights and put the phone away.', 'Make a warm, caffeine-free drink.', 'Cleanse your face and apply your eye cream.', 'Take a few minutes just for you, eyes closed.', 'Get tomorrow’s things ready so you sleep with a light mind.'] },
        { h: 'UVELEA Eye at the heart of it', p: ['After your cream, place both patches under your eyes and start on level 1. Soft red light, gentle vibration, then automatic shut-off. Put the patches back in their metal case: they charge for next time.'] },
        { h: 'Regularity beats duration', p: ['No need for an hour: a few minutes every evening is enough for this moment to become something you look forward to.'] },
      ],
      note: 'Use UVELEA Eye with your eyes closed and never look straight into the light.',
    },
  },
  {
    slug: 'contour-des-yeux-gestes',
    image: 'uvelea-eye-k2-lumiere.webp',
    date: '2026-12-01',
    minutes: 3,
    ar: {
      title: 'محيط العين: ما هي الحركات البسيطة للعناية به كل يوم؟',
      excerpt: 'بشرة محيط العين رقيقة وتحتاج إلى لطف. عادات يومية سهلة لنظرة تبدو أكثر انتعاشاً.',
      sections: [
        { h: 'منطقة رقيقة تستحق اللطف', p: ['بشرة محيط العين أرق من باقي الوجه، وتتأثر بقلة النوم والشاشات والتعب. لذلك نتعامل معها بلطف: بلا فرك، وبمنتجات خفيفة.'] },
        { h: 'روتين بسيط صباحاً ومساءً', list: ['نظّفي بلطف، ونشّفي بالتربيت لا بالفرك.', 'ضعي كمية صغيرة من كريم محيط العين بطرف البنصر.', 'وزّعيه بنقرات خفيفة من الداخل إلى الخارج.', 'صباحاً: واقي الشمس والنظارات الشمسية في الخارج.', 'مساءً: نوم كافٍ وماء خلال اليوم.'] },
        { h: 'لمسة استرخاء مع UVELEA Eye', p: ['بعد وضع الكريم، تأتي لصقات UVELEA Eye لتكمل الروتين: تُوضع تحت العينين، والعينان مغمضتان، وتجمع بين الضوء الأحمر والاهتزاز اللطيف. لحظة عناية تمنح نظرتكِ إحساساً بالانتعاش.'] },
      ],
      note: 'لا تستعمليه على بشرة متهيجة أو مجروحة أو بعد علاج تجميلي حديث، ولا تضعي اللصقات على الجفن.',
    },
    fr: {
      title: 'Contour des yeux : quels gestes simples au quotidien ?',
      excerpt: 'La peau du contour des yeux est fine et demande de la douceur. Des habitudes faciles pour un regard qui paraît plus frais.',
      sections: [
        { h: 'Une zone fine qui mérite de la douceur', p: ['La peau du contour des yeux est plus fine que le reste du visage et réagit au manque de sommeil, aux écrans, à la fatigue. On la traite donc en douceur : pas de frottement, des produits légers.'] },
        { h: 'Une routine simple, matin et soir', list: ['Nettoyez doucement et séchez en tapotant, sans frotter.', 'Prenez une petite quantité de crème contour des yeux du bout de l’annulaire.', 'Appliquez par petits tapotements, de l’intérieur vers l’extérieur.', 'Le matin : protection solaire et lunettes de soleil dehors.', 'Le soir : un vrai temps de sommeil, et de l’eau dans la journée.'] },
        { h: 'Une touche de détente avec UVELEA Eye', p: ['Après la crème, les patchs UVELEA Eye complètent la routine : posés sous les yeux, yeux fermés, ils associent lumière rouge et vibration douce. Un moment de soin pour un regard qui se sent plus frais.'] },
      ],
      note: 'Ne pas utiliser sur une peau irritée, blessée ou après un soin esthétique récent, ni sur la paupière.',
    },
    en: {
      title: 'Eye contour: which simple everyday habits?',
      excerpt: 'The skin around the eyes is thin and needs gentleness. Easy daily habits for a fresher-looking gaze.',
      sections: [
        { h: 'A delicate area that deserves gentleness', p: ['The skin around the eyes is thinner than the rest of the face and reacts to short nights, screens and tiredness. So treat it gently: no rubbing, light products.'] },
        { h: 'A simple routine, morning and night', list: ['Cleanse gently and pat dry, never rub.', 'Take a small amount of eye cream on your ring finger.', 'Apply with light taps, from the inside out.', 'Morning: sunscreen and sunglasses outdoors.', 'Night: enough sleep, and water during the day.'] },
        { h: 'A relaxing touch with UVELEA Eye', p: ['After your cream, the UVELEA Eye patches complete the routine: placed under the eyes, eyes closed, they combine red light and gentle vibration. A moment of care for a gaze that feels fresher.'] },
      ],
      note: 'Do not use on irritated or broken skin, right after a cosmetic treatment, or on the eyelid.',
    },
  },
  {
    slug: 'pause-bureau-voyage',
    image: 'uvelea-eye-sahara-open.webp',
    date: '2026-12-01',
    minutes: 3,
    ar: {
      title: 'في المكتب أو في السفر: كيف تمنحين نفسكِ استراحة حقيقية لبضع دقائق؟',
      excerpt: 'اجتماعات، طريق طويل، طائرة… أحياناً لا نجد وقتاً للراحة. بضع دقائق مخططة جيداً قد تكفي.',
      sections: [
        { h: 'الاستراحة القصيرة تُحسب', p: ['لا نحتاج دائماً إلى عطلة لنرتاح. بضع دقائق بعيداً عن الشاشة، مع تنفس هادئ، تساعد على الرجوع إلى العمل بذهن أصفى.'] },
        { h: 'استراحة في خمس دقائق', list: ['ابتعدي عن الشاشة وأغمضي عينيكِ.', 'تنفسي ببطء: شهيق 4 ثوانٍ، زفير 6 ثوانٍ.', 'حرّكي الكتفين والرقبة بلطف.', 'اشربي كأس ماء.', 'انظري إلى شيء بعيد قبل الرجوع.'] },
        { h: 'رفيقة خفيفة في حقيبتكِ', p: ['بوزن 86 غراماً وعلبة معدنية صغيرة (75 × 75 مم)، ترافقكِ UVELEA Eye في الحقيبة والمكتب والسفر. لصقتان لاسلكيتان تضعينهما تحت العينين، والعينان مغمضتان، لتحوّلي استراحة قصيرة إلى لحظة عناية.'] },
      ],
      note: 'لا تستعمليه أثناء القيادة أو أي نشاط يحتاج إلى عينين مفتوحتين.',
    },
    fr: {
      title: 'Au bureau ou en voyage : comment s’accorder une vraie pause de quelques minutes ?',
      excerpt: 'Réunions, longs trajets, avion… on ne trouve pas toujours le temps de souffler. Quelques minutes bien utilisées peuvent suffire.',
      sections: [
        { h: 'Les petites pauses comptent', p: ['Pas besoin de vacances pour se reposer. Quelques minutes loin de l’écran, avec une respiration calme, aident à reprendre avec l’esprit plus clair.'] },
        { h: 'Une pause en cinq minutes', list: ['Éloignez-vous de l’écran et fermez les yeux.', 'Respirez lentement : inspirez 4 secondes, expirez 6 secondes.', 'Faites bouger doucement épaules et nuque.', 'Buvez un verre d’eau.', 'Regardez au loin avant de reprendre.'] },
        { h: 'Un compagnon léger dans votre sac', p: ['86 g et un petit étui en métal (75 × 75 mm) : UVELEA Eye vous suit dans le sac, au bureau et en voyage. Deux patchs sans fil, posés sous les yeux, yeux fermés, pour transformer une courte pause en moment de soin.'] },
      ],
      note: 'Ne pas utiliser en conduisant ni pendant une activité qui demande d’avoir les yeux ouverts.',
    },
    en: {
      title: 'At the office or travelling: how to take a real break in a few minutes',
      excerpt: 'Meetings, long trips, flights… there isn’t always time to breathe. A few well-used minutes can be enough.',
      sections: [
        { h: 'Short breaks count', p: ['You don’t need a holiday to rest. A few minutes away from the screen, with calm breathing, help you get back to work with a clearer mind.'] },
        { h: 'A five-minute break', list: ['Step away from the screen and close your eyes.', 'Breathe slowly: in for 4 seconds, out for 6.', 'Gently roll your shoulders and neck.', 'Drink a glass of water.', 'Look at something far away before you resume.'] },
        { h: 'A light companion in your bag', p: ['86 g and a small metal case (75 × 75 mm): UVELEA Eye comes along in your bag, to the office and on trips. Two wireless patches, placed under your eyes with eyes closed, turn a short break into a moment of care.'] },
      ],
      note: 'Do not use while driving or during any activity that needs your eyes open.',
    },
  },
  {
    slug: 'mamans-temps-pour-soi',
    image: 'uvelea-eye-hijab-open.webp',
    date: '2026-12-01',
    minutes: 3,
    ar: {
      title: 'أمّ مشغولة: كيف تجدين بضع دقائق لنفسكِ كل يوم؟',
      excerpt: 'الأطفال، البيت، العمل… وتبقين آخر شخص في القائمة. أفكار واقعية لتستعيدي لحظة لكِ وحدكِ.',
      sections: [
        { h: 'الاهتمام بنفسكِ ليس أنانية', p: ['حين ترتاحين قليلاً، تعودين إلى عائلتكِ بصبر وطاقة أكبر. بضع دقائق لكِ هي أيضاً هدية لمن حولكِ.'] },
        { h: 'أفكار لإيجاد الوقت', list: ['استغلي قيلولة الصغار أو وقت نومهم مساءً.', 'استيقظي قبل البيت بعشر دقائق، مرة أو مرتين في الأسبوع.', 'تقاسمي المهام: اطلبي المساعدة بلا حرج.', 'اجعلي موعدكِ مع نفسكِ ثابتاً، مثل أي موعد مهم.'] },
        { h: 'لحظة بلا يدين', p: ['لأن لصقات UVELEA Eye لاسلكية، لا تحتاجين إلى إمساكها: تضعينها تحت عينيكِ، تغمضين عينيكِ، وتستمتعين بضوء أحمر ناعم واهتزاز لطيف. ويتوقف الجهاز وحده.'] },
      ],
      note: 'في حالة الحمل أو مشكلة في العين، استشيري الطبيب قبل الاستعمال. احفظي الجهاز بعيداً عن متناول الأطفال.',
    },
    fr: {
      title: 'Mamans débordées : comment trouver quelques minutes pour soi chaque jour ?',
      excerpt: 'Enfants, maison, travail… et vous passez toujours en dernier. Des idées réalistes pour retrouver un moment à vous.',
      sections: [
        { h: 'Prendre soin de soi n’est pas égoïste', p: ['Quand vous soufflez un peu, vous revenez vers votre famille avec plus de patience et d’énergie. Quelques minutes pour vous, c’est aussi un cadeau pour ceux qui vous entourent.'] },
        { h: 'Des idées pour trouver le temps', list: ['Profitez de la sieste ou du coucher des enfants.', 'Levez-vous dix minutes avant la maison, une ou deux fois par semaine.', 'Partagez les tâches : demandez de l’aide sans culpabiliser.', 'Fixez votre rendez-vous avec vous-même, comme n’importe quel rendez-vous important.'] },
        { h: 'Un moment sans les mains', p: ['Les patchs UVELEA Eye sont sans fil, inutile de les tenir : posez-les sous les yeux, fermez les yeux et profitez de la lumière rouge douce et de la vibration légère. L’appareil s’arrête tout seul.'] },
      ],
      note: 'En cas de grossesse ou de problème oculaire, demandez l’avis d’un médecin avant utilisation. Tenir hors de portée des enfants.',
    },
    en: {
      title: 'Busy mums: how to find a few minutes for yourself every day',
      excerpt: 'Kids, home, work… and you always come last. Realistic ideas to win back a moment of your own.',
      sections: [
        { h: 'Self-care isn’t selfish', p: ['When you rest a little, you come back to your family with more patience and energy. A few minutes for you is also a gift to the people around you.'] },
        { h: 'Ideas to find the time', list: ['Use the kids’ nap or bedtime.', 'Get up ten minutes before the house, once or twice a week.', 'Share the chores: ask for help without guilt.', 'Make your appointment with yourself fixed, like any important appointment.'] },
        { h: 'A hands-free moment', p: ['The UVELEA Eye patches are wireless, so no need to hold them: place them under your eyes, close your eyes and enjoy soft red light and gentle vibration. The device switches off by itself.'] },
      ],
      note: 'If you are pregnant or have an eye condition, ask a doctor before use. Keep out of reach of children.',
    },
  },
];

export const UI = {
  ar: { journal: 'مجلة UVELEA', journalSub: 'نصائح بسيطة لراحة عينيكِ وطقوس العناية اليومية.', read: 'اقرئي المقال', min: 'د قراءة', back: 'كل المقالات', home: 'الرئيسية', order: 'اطلبي الآن', cta: 'اكتشفي UVELEA Eye', ctaP: 'لصقتان لاسلكيتان بالضوء الأحمر والاهتزاز اللطيف. الدفع عند الاستلام في كل ولايات الجزائر.', note: 'تنبيه' },
  fr: { journal: 'Le Journal UVELEA', journalSub: 'Des conseils simples pour le confort de vos yeux et vos rituels de soin.', read: 'Lire l’article', min: 'min de lecture', back: 'Tous les articles', home: 'Accueil', order: 'Commander', cta: 'Découvrir UVELEA Eye', ctaP: 'Deux patchs sans fil, lumière rouge et vibration douce. Paiement à la livraison partout en Algérie.', note: 'À savoir' },
  en: { journal: 'The UVELEA Journal', journalSub: 'Simple tips for comfortable eyes and everyday care rituals.', read: 'Read the article', min: 'min read', back: 'All articles', home: 'Home', order: 'Order now', cta: 'Discover UVELEA Eye', ctaP: 'Two wireless patches, red light and gentle vibration. Cash on delivery everywhere in Algeria.', note: 'Good to know' },
};
