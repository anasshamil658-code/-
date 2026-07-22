import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, Play, ArrowLeft, ArrowRight, Sparkles, Quote, BookOpen } from 'lucide-react';
import { Book } from '../types';

interface BookTeaserFeedProps {
  book: Book;
  onClose: () => void;
  onProceedToRead: () => void;
}

// Curated beautiful, atmospheric Arabic storyboards/reels for the major categories or specific books
const getTeaserSlides = (book: Book) => {
  const title = book.title;
  
  // 1984
  if (book.id.includes('1984')) {
    return [
      {
        title: "عالم المراقبة المطلقة",
        quote: "في زوايا لندن الكئيبة، ترتفع لافتات 'الأخ الأكبر يراقبك' في كل مكان، وتسلب شاشات الرصد الهمسات والخلجات.",
        source: "رواية 1984 - المشهد الأول",
        tags: ["ديستوبيا", "الأخ الأكبر", "غموض"]
      },
      {
        title: "الحرية الفكرية المصادرة",
        quote: "«الحرية هي حرية القول بأن اثنين زائد اثنين يساوي أربعة. إذا سُمح بذاك، تلاشت جدران الوهم الكبرى».",
        source: "رواية 1984 - الصراع النفسي",
        tags: ["الحقيقة", "وعي", "مقاومة"]
      },
      {
        title: "حتمية التحكم بالزمن",
        quote: "«من يسيطر على الماضي يسيطر على المستقبل، ومن يسيطر على الحاضر يسيطر على الماضي».",
        source: "رواية 1984 - الحكمة الختامية",
        tags: ["فلسفة القوة", "جورج أورويل", "تحذير"]
      }
    ];
  }

  // فن الحرب
  if (book.id.includes('art-of-war')) {
    return [
      {
        title: "فلسفة المواجهة والذكاء",
        quote: "«أعظم درجات المهارة هي كسر مقاومة العدو دون قتال فعلي. القيادة الحقيقية هي كسب الحرب بالعقل أولاً».",
        source: "فن الحرب - السلاح الصامت",
        tags: ["حكمة عسكرية", "استراتيجية", "ذكاء"]
      },
      {
        title: "المرونة التامة كالماء",
        quote: "«كن خفيفاً كالريح، ثابتاً كالجبل، وتدفق كالماء الذي يتكيف مع شكل الإناء ولا يصطدم بالصخر».",
        source: "فن الحرب - التكيف والمرونة",
        tags: ["مرونة", "تأثير", "تفوق"]
      },
      {
        title: "النصر الأبدي المطلق",
        quote: "«إذا كنت تعرف نفسك وتعرف عدوك، فلن تهزم في مئة معركة. المعرفة هي السلاح الأقوى على الإطلاق».",
        source: "فن الحرب - قانون المعرفة",
        tags: ["سون تزو", "بصيرة", "انتصار"]
      }
    ];
  }

  // البؤساء
  if (book.id.includes('les-miserables')) {
    return [
      {
        title: "تراجيديا البؤس والظلم",
        quote: "في شوارع باريس المظلمة، يصارع 'جان فالجان' قدره من أجل رغيف خبز، ليدفع ثمنه سنوات طويلة من القهر خلف القضبان.",
        source: "رواية البؤساء - صراع القدر",
        tags: ["دراما", "عدالة غائبة", "كفاح"]
      },
      {
        title: "منارة الرحمة والتغيير",
        quote: "«الرحمة والضمير هما النور الصامت الذي يمكن أن يحول أقسى القلوب إلى ينابيع جارية من العطاء والتضحية».",
        source: "رواية البؤساء - التحول العظيم",
        tags: ["تسامح", "حب الإنسانية", "فكتور هوغو"]
      },
      {
        title: "انتصار الروح الإنسانية",
        quote: "«حتى في أحلك ليالي البؤس قسوة، سينتهي الليل وستشرق شمس الأمل، لتعلن ولادة النفوس الحرة الكريمة».",
        source: "رواية البؤساء - فجر جديد",
        tags: ["أمل", "حرية", "خلاص"]
      }
    ];
  }

  // حي بن يقظان
  if (book.id.includes('hayy-ibn-yaqdhan')) {
    return [
      {
        title: "النشوء الفطري في عزلة الكون",
        quote: "طفل ينشأ وحيداً في جزيرة معزولة تحضنه الطبيعة، ليبدأ رحلة بصرية وعقلية خارقة لاستكشاف أسرار الوجود من حوله.",
        source: "حي بن يقظان - مهد الوعي",
        tags: ["فطرة", "طبيعة", "ابن طفيل"]
      },
      {
        title: "العقل والارتقاء الفلسفي",
        quote: "بتشريح الكائنات ومراقبة النجوم، يتجاوز العقل المحسوسات ليدرك القوانين الخفية والروح المحركة لهذا الكون البديع.",
        source: "حي بن يقظان - نور المعرفة",
        tags: ["تفكير عميق", "بحث علمي", "فلسفة"]
      },
      {
        title: "الاتصال بالخالق والوجد الخالد",
        quote: "«حين كملت غايات العقل، أشرق نور اليقين في قلبه، ليعرف الخالق في صمت العزلة وسكينة التأمل الروحي الأرفع».",
        source: "حي بن يقظان - بلوغ السكينة",
        tags: ["روحانيات", "إشراق", "توحيد"]
      }
    ];
  }

  // طوق الحمامة
  if (book.id.includes('tawq-al-hamamah')) {
    return [
      {
        title: "فلسفة الحب وأسرار الأرواح",
        quote: "«الحب ليس مجرد عاطفة عابرة، بل هو ائتلاف النفوس وتقارب الأرواح في عالم النقاء العلوي والمحبة الخالصة».",
        source: "طوق الحمامة - جوهر الائتلاف",
        tags: ["ابن حزم", "أدب أندلسي", "مشاعر"]
      },
      {
        title: "علامات الوجد وأحوال المحبين",
        quote: "من إدمان النظر ومتابعة اللحظ، إلى كتمان السر والوفاء بالعهود، يحلل الكاتب سلوك المحبين بلمسة أدبية دقيقة ونبيلة.",
        source: "طوق الحمامة - أحوال القلوب",
        tags: ["علم النفس", "وفاء", "أناقة الأدب"]
      },
      {
        title: "الارتقاء بالعاطفة والعفة",
        quote: "«أعظم الحب ما تكلل بالوفاء والعفة، والسمو بالوجدان ليكون دافعاً للفضيلة والأخلاق السامية في مسيرة العمر».",
        source: "طوق الحمامة - نبل المشاعر",
        tags: ["عفة", "سمو", "روح طاهرة"]
      }
    ];
  }

  // رياض الصالحين
  if (book.id.includes('riyad-as-salihin')) {
    return [
      {
        title: "رياض التقوى وجلاء القلوب",
        quote: "مجموع من أصح أحاديث المصطفى ﷺ، صيغت لتكون دليلاً يومياً للمسلم لبناء النفس وتطهير السلوك وجلاء غبار الدنيا.",
        source: "رياض الصالحين - الإمام النووي",
        tags: ["حديث شريف", "إيمان", "سكينة"]
      },
      {
        title: "منبع النوايا الصادقة",
        quote: "«إنما الأعمال بالنيات..» نبضات الإخلاص الأولى التي تؤصل لسلامة النية في كل حركة وسكنة يعيشها الإنسان.",
        source: "رياض الصالحين - باب الإخلاص",
        tags: ["صدق", "نية", "طمأنينة"]
      },
      {
        title: "منهاج الأخلاق والمروءة",
        quote: "دعوة لليقين، الصبر، الرفق والتواضع.. خطوات نبوية واضحة ترسم معالم الشخصية الراقية والقلب المطمئن السليم.",
        source: "رياض الصالحين - الأخلاق النبوية",
        tags: ["أخلاق", "رحمة", "يقين"]
      }
    ];
  }

  // الرجل الذي باع ظله
  if (book.id.includes('man-sold-shadow')) {
    return [
      {
        title: "مأساة التنازل عن الهوية",
        quote: "ماذا يحدث عندما يبيع الإنسان أثمن ما يملك في لحظة ضعف مادي؟ الظل هنا ليس انحجاباً للضوء بل هو الكرامة والجذور.",
        source: "الرجل الذي باع ظله - الصفقة المشؤومة",
        tags: ["يوسف زيدان", "رمزية", "تساؤل"]
      },
      {
        title: "عزلة المجد والندم المتأخر",
        quote: "«امتلكتُ الذهب والقصور، لكنني صرت مسخاً منبوذاً بلا ظل على الأرض، يفر مني الصغار ويهمس في أثري الكبار».",
        source: "الرجل الذي باع ظله - وجع الفقد",
        tags: ["عزلة", "ندم", "بحث عن الذات"]
      },
      {
        title: "رحلة استعادة الجوهر",
        quote: "لا قيمة للمكاسب المادية إن خسرت انعكاسك الإنساني. رحلة مضنية للبحث عن الظل الضائع واسترداد كرامة الوجود الفردي.",
        source: "الرجل الذي باع ظله - اليقظة",
        tags: ["خلاص", "حرية", "عمق إنساني"]
      }
    ];
  }

  // مئة عام من العزلة
  if (book.id.includes('hundred-years')) {
    return [
      {
        title: "ولادة ماكوندو والواقع السحري",
        quote: "تأسيس قرية ماكوندو الأسطورية، حيث تمتزج المعجزات بالواقع اليومي، وتتداخل الأزمنة والخيالات بلا حواجز.",
        source: "مئة عام من العزلة - البدايات",
        tags: ["غابرييل ماركيز", "واقعية سحرية", "خيال"]
      },
      {
        title: "لعنة العزلة والتكرار الخالد",
        quote: "سلالة آل بوينديا يورثون العزلة جيلاً بعد جيل، ويعيشون في حلقة زمنية مفرغة تعيد الأخطاء والأحلام ذاتها.",
        source: "مئة عام من العزلة - عمق المأساة",
        tags: ["عزلة موروثة", "أجيال", "تاريخ معاد"]
      },
      {
        title: "نهاية الأسطورة وبقاء الأثر",
        quote: "«إن السلالات المحكوم عليها بمئة عام من العزلة، لم تكن تملك فرصة ثانية على وجه الأرض».. زوال العاصفة وبقاء الفن.",
        source: "مئة عام من العزلة - السطور الأخيرة",
        tags: ["نهاية ملحمية", "فناء", "أثر خالد"]
      }
    ];
  }

  // العادات الذرية
  if (book.id.includes('atomic-habits')) {
    return [
      {
        title: "قوة التحسينات المتناهية الصغر",
        quote: "«العادات الذرية هي لبنات التغيير الصغيرة. التحسن بنسبة 1٪ يومياً يصنع فارقاً مهولاً بمقدار 37 ضعفاً سنوياً».",
        source: "العادات الذرية - سحر البدايات",
        tags: ["جيمس كلير", "تطوير الذات", "إنتاجية"]
      },
      {
        title: "التركيز على الهوية لا الأهداف",
        quote: "«التغيير الحقيقي لا يبدأ بما تريد تحقيقه، بل بالشخص الذي تريد أن تصبح عليه. الهوية هي محرك السلوك الثابت».",
        source: "العادات الذرية - إعادة صياغة الذات",
        tags: ["بناء الهوية", "سلوك يومي", "وعي"]
      },
      {
        title: "تصميم البيئة الجاذبة",
        quote: "«اجعل العادة الحسنة واضحة وجذابة وسهلة ومُرضية. لا تعتمد على الإرادة وحدها، بل صمم بيئتك لتساندك صامتة».",
        source: "العادات الذرية - القوانين الأربعة",
        tags: ["تصميم الحياة", "نجاح مستمر", "انضباط"]
      }
    ];
  }

  // فن اللامبالاة
  if (book.id.includes('subtle-art')) {
    return [
      {
        title: "صدمة الواقعية والتخلي عن المثالية",
        quote: "«الحياة ليست وردية دائماً. السعي المستمر وراء السعادة الإيجابية المزيفة هو بحد ذاته تجربة سلبية مدمرة للذات».",
        source: "فن اللامبالاة - مارك مانسون",
        tags: ["تصالح مع الواقع", "صراحة", "تفكير حر"]
      },
      {
        title: "فن اختيار المعارك الحقيقية",
        quote: "«اللامبالاة لا تعني ألا تهتم بأي شيء، بل تعني أن تهتم فقط بالأشياء النبيلة والأساسية التي تستحق طاقتك المحدودة».",
        source: "فن اللامبالاة - ترتيب الأولويات",
        tags: ["سلام داخلي", "وعي نفسي", "تركيز"]
      },
      {
        title: "تقبل المعاناة والمسؤولية الكاملة",
        quote: "«نحن مسؤولون بالكامل عن ردود أفعالنا تجاه أحداث الحياة، وتقبل الألم هو البوابة الوحيدة للنمو والصلابة النفسية».",
        source: "فن اللامبالاة - جوهر القوة",
        tags: ["نضج", "صلابة", "حرية حقيقية"]
      }
    ];
  }

  // قوة العادات
  if (book.id.includes('power-of-habit')) {
    return [
      {
        title: "تشريح الحلقة العصبية للعادات",
        quote: "تعمل عاداتنا عبر حلقة بسيطة وتلقائية: (المحفز الصامت، السلوك المعتاد اليومي، ثم المكافأة التي تبهج الدماغ).",
        source: "قوة العادات - تشارلز دويج",
        tags: ["علم الأعصاب", "آلية الدماغ", "فهم السلوك"]
      },
      {
        title: "القاعدة الذهبية لتغيير السلوك",
        quote: "«لكي تغير عادة سيئة بنجاح، لا تحاول تدميرها بالكامل؛ بل حافظ على المحفز والمكافأة وغير السلوك الأوسط فقط».",
        source: "قوة العادات - القاعدة الذهبية",
        tags: ["علاج العادات", "إرادة واعية", "تغيير ذكي"]
      },
      {
        title: "العادات المحورية ومفاتيح النجاح",
        quote: "«بعض العادات تملك تأثيراً متسلسلاً؛ مثل ممارسة الرياضة أو تدوين النفقات، فهي تنظم بقية جوانب حياتك تلقائياً».",
        source: "قوة العادات - قوة التغيير",
        tags: ["نجاح متكامل", "أثر متسلسل", "نمط حياة"]
      }
    ];
  }

  // الأمير الصغير
  if (book.id.includes('little-prince')) {
    return [
      {
        title: "براءة الطفولة وجفاف عالم الكبار",
        quote: "أمير ذهبي صغير يهبط من كويكبه البعيد، ليدهش من تعقيدات وجفاف عالم الكبار الذين نسوا متعة التخيل العميقة.",
        source: "الأمير الصغير - اللقاء الأول",
        tags: ["رقة وخيال", "أنطوان دي سانت", "براءة"]
      },
      {
        title: "سر الوردة والمسؤولية الكبرى",
        quote: "«وردتي فريدة في الكون لأنني أنا من سقاها، وحماها بالزجاج، واستمع لشكواها صامتاً. الحب تضحية ومسؤولية».",
        source: "الأمير الصغير - معنى الحب",
        tags: ["إخلاص", "اهتمام", "عمق شعوري"]
      },
      {
        title: "السر العظيم للثعلب الصديق",
        quote: "«لا نرى بوضوح إلا من خلال القلب. الأشياء الأكثر جوهرية وأهمية في هذه الحياة تظل خفية عن العيون المجردة».",
        source: "الأمير الصغير - الحكمة الأبدية",
        tags: ["بصيرة القلب", "صداقة نادمة", "حكمة"]
      }
    ];
  }

  // مقدمة ابن خلدون
  if (book.id.includes('muqaddimah-ibn-khaldun') || book.id.includes('muqaddimah')) {
    return [
      {
        title: "تأسيس علم العمران البشري",
        quote: "«إن التاريخ في ظاهره لا يزيد عن الإخبار، وفي باطنه نظر وتحقيق، وتعليل للكائنات ومبادئها دقيق وعميق».",
        source: "مقدمة ابن خلدون - جوهر التاريخ",
        tags: ["فلسفة التاريخ", "تأسيس العلم", "ابن خلدون"]
      },
      {
        title: "نظرية العصبية ونشوء الدول",
        quote: "العصبية والروابط المشتركة هي المحرك الأساسي لنشوء الممالك والدول، والترف وحياة الدعة هما نذير الهرم والزوال.",
        source: "مقدمة ابن خلدون - أطوار الدولة",
        tags: ["عصبية", "اجتماع بشري", "قوة الدول"]
      },
      {
        title: "أثر البيئة والجغرافيا في البشر",
        quote: "يفصل الكاتب أثر الأقاليم الجغرافية والطقس ونوع الغذاء على طبائع البشر وسلوكهم وأخلاقهم وتطور مجتمعاتهم.",
        source: "مقدمة ابن خلدون - تفاعل الإنسان والبيئة",
        tags: ["طبيعة وجغرافيا", "عبر خالدة", "حكمة أندلسية"]
      }
    ];
  }

  // جدد حياتك
  if (book.id.includes('renew-your-life')) {
    return [
      {
        title: "العيش في حدود اليوم الحاضر",
        quote: "«دعك من آلام الأمس القريب، ولا تحمل هموم الغد البعيد؛ بل ركز كامل طاقتك لتعيش يومك هذا كأنه كل عمرك».",
        source: "جدد حياتك - الشيخ محمد الغزالي",
        tags: ["إيجابية", "سلام داخلي", "طمأنينة"]
      },
      {
        title: "انسجام اليقين والعمل",
        quote: "مقاربة مبدعة تربط بين علم النفس الحديث وحكم ديل كارنيجي، وقيم الإسلام السامية لتجديد نشاط الروح والجسد.",
        source: "جدد حياتك - علاج القلق",
        tags: ["يقين بالله", "شفاء نفسي", "تطوير"]
      },
      {
        title: "صناعة السرور وقوة الفكرة",
        quote: "«أفكارك هي التي تصنع حياتك وسعادتك. عود عقلك على التفاؤل والعمل النافع، لتشرق الطمأنينة في قلبك صامتة».",
        source: "جدد حياتك - فجر جديد للروح",
        tags: ["صناعة التفاؤل", "عقل متزن", "نجاح"]
      }
    ];
  }

  // كليلة ودمنة
  if (book.id.includes('kalila-wa-dimna')) {
    return [
      {
        title: "قصص الحكمة على ألسنة الحيوان",
        quote: "كتاب هندي الأصل صاغه 'ابن المقفع' بلغة عربية باذخة، ليعلم الملوك والحكماء سياسة الأمور وتدبير الرعية بالرمزية والتشبيه.",
        source: "كليلة ودمنة - دهاء كليلة وحكمة دمنة",
        tags: ["حكم سياسية", "ابن المقفع", "رمزية"]
      },
      {
        title: "باب الصداقة والوفاء الصادق",
        quote: "قصة 'الحمامة المطوقة' والجرذ والغراب، تجسد كيف ينقذ التعاون والإخلاص الصادق الأصدقاء من غياهب الهلاك المحتوم.",
        source: "كليلة ودمنة - قوة الاتحاد والوفاء",
        tags: ["تعاون", "صداقة حقيقية", "أمثال"]
      },
      {
        title: "مآل الخديعة والنميمة المفسدة",
        quote: "«لا تكن كالأسد الذي صدق وشاية الثعلب في رفيقه الثور، فالنميمة تفسد القلوب العظيمة وهدم أركان الأمان الصادق».",
        source: "كليلة ودمنة - عاقبة الوشاة",
        tags: ["فراسة", "تحذير من النفاق", "تأمل"]
      }
    ];
  }

  // صيد الخاطر
  if (book.id.includes('sayd-al-khatir')) {
    return [
      {
        title: "أفكار هاربة قيدتها الدواة",
        quote: "«لما كانت الخواطر والهمسات تسري كالعصافير سريعة الزوال، صيدها وتقييدها بالكتابة هو أمان العقل وبقاء الأثر الحكيم».",
        source: "صيد الخاطر - الإمام ابن الجوزي",
        tags: ["كتابة وتدوين", "خواطر عابرة", "بصيرة"]
      },
      {
        title: "مراجعات النفس وصراحة الوجدان",
        quote: "يغوص الكاتب بجرأة فريدة في مراجعة هفوات نفسه، وملاحظة تقلبات الحياة، ليقدم نصائح مخلصة تلامس قلب القارئ.",
        source: "صيد الخاطر - حديث الذات الصادق",
        tags: ["تربية النفس", "تأملات حياتية", "تسامح"]
      },
      {
        title: "حقيقة الدنيا الفانية ومأوى الروح",
        quote: "«الذكي هو من يعبر الدنيا عابراً متزوداً، باحثاً عن الفضائل والعلوم النافعة التي تبني مجد الروح وتخلد السيرة».",
        source: "صيد الخاطر - الحكمة الكبرى",
        tags: ["سلوك إيماني", "نبل الغاية", "راحة البال"]
      }
    ];
  }

  // الخيميائي
  if (book.id.includes('the-alchemist')) {
    return [
      {
        title: "نداء الأسطورة الشخصية والشغف",
        quote: "يرحل الراعي 'سانتياغو' من سهول الأندلس متبعاً حلمه بوجود كنز مدفون قرب أهرامات مصر، ليعلمنا معنى السعي وراء الشغف والقدر.",
        source: "رواية الخيميائي - باولو كويلو",
        tags: ["رحلة البحث", "أحلام غالية", "إصرار"]
      },
      {
        title: "لغة الكون وعلامات القدر",
        quote: "«الكون بأسره يهمس لنا بالعلامات والرموز، وعندما تريد شيئاً بصدق، فإن العالم بأسره يتآمر ليساندك على نيله».",
        source: "رواية الخيميائي - قراءة الإشارات",
        tags: ["تفاؤل كوني", "إيمان بالهدف", "حكمة السفر"]
      },
      {
        title: "الكنز الحقيقي في عمق الروح",
        quote: "بعد عناء المسير ومواجهة المخاطر، يدرك سانتياغو أن الكنز لم يكن مدفوناً في رمال الأهرام، بل كان داخل قلبه الممتلئ بالتجربة.",
        source: "رواية الخيميائي - سر الذهب الداخلي",
        tags: ["نهاية الرحلة", "يقظة نفسية", "سلام"]
      }
    ];
  }

  // كتاب الروح
  if (book.id.includes('kitab-al-ruh')) {
    return [
      {
        title: "أسرار البرزخ وعالم الروح",
        quote: "يغوص ابن القيم بأسلوبه البليغ في كشف أسرار الروح وجوهرها اللطيف، وكيف تتلاقى وتتزاور في برزخها بعد مفارقة الجسد.",
        source: "كتاب الروح - ابن قيم الجوزية",
        tags: ["أسرار الروح", "تأصيل إيماني", "وجدان"]
      },
      {
        title: "تأثر الروح بالذكر والدعاء",
        quote: "«إن أرواح الموتى تأنس بدعاء الأحياء واستغفارهم وصدقاتهم، وتفرح بها فرح الغائب بهدية تصله من أحبابه».",
        source: "كتاب الروح - رابط المحبة الخالد",
        tags: ["دعاء ووفاء", "ألفة القلوب", "طمأنينة"]
      },
      {
        title: "السمو الروحي والاتصال برب الأرض",
        quote: "«كلما علت الروح وتطهرت من درن الشهوات والغرور، تفتحت لها أبواب السكينة ورأت من جلال الإيمان ما يعجز عنه الوصف البشري».",
        source: "كتاب الروح - السمو والارتقاء",
        tags: ["تسامي الروح", "نقاء داخلي", "يقين"]
      }
    ];
  }

  // كيف تكسب الأصدقاء
  if (book.id.includes('how-win-friends')) {
    return [
      {
        title: "قوة الكلمة الطيبة والتقدير",
        quote: "«أعمق دافع في الطبيعة الإنسانية هو الرغبة في الشعور بالأهمية والتقدير الصادق غير المصطنع. ابدأ بالثناء اللطيف دائماً».",
        source: "كيف تكسب الأصدقاء - ديل كارنيجي",
        tags: ["لباقة تواصل", "سحر الكلمات", "ذكاء اجتماعي"]
      },
      {
        title: "أسرار الإنصات وكسب المحبة",
        quote: "«لكي تكون متحدثاً بارعاً، كن مستمعاً متميزاً وشجع الآخرين على التحدث عن أنفسهم واهتماماتهم بصدق وبدون مصلحة».",
        source: "كيف تكسب الأصدقاء - سحر الإنصات",
        tags: ["اهتمام حقيقي", "علاقات ناجحة", "تسامح"]
      },
      {
        title: "تجنب الجدال وبناء الجسور",
        quote: "«الجدال العقيم لا ينتج عنه إلا خسارة النفوس. اكسب الخلاف بالرفق وتفهم وجهات نظر الآخرين وصمم جسور المودة الصامتة».",
        source: "كيف تكسب الأصدقاء - سياسة القلوب",
        tags: ["إقناع هادئ", "مروءة ولطف", "تأثير إيجابي"]
      }
    ];
  }

  // يوتوبيا
  if (book.id.includes('utopia')) {
    return [
      {
        title: "انقسام العالم والجدار العازل",
        quote: "في مصر عام 2023، ينعزل الأثرياء خلف جدران 'يوتوبيا' المحصنة والمحروسة بالأسلاك والجنود، تاركين بقية الشعب في بؤس تام.",
        source: "رواية يوتوبيا - د. أحمد خالد توفيق",
        tags: ["رواية ديستوبية", "أحمد خالد توفيق", "إثارة"]
      },
      {
        title: "رحلة صيد الفقراء والملل القاتل",
        quote: "يخرج شاب ثري فاره من يوتوبيا بدافع الملل ليتسلل بين العوام ويصطاد إنساناً بائساً للترفيه الفج والمراهنة على حياته.",
        source: "رواية يوتوبيا - صراع البقاء والمغامرة",
        tags: ["تشويق وإثارة", "واقع مرير", "صدمة"]
      },
      {
        title: "المأساة الإنسانية وانهيار الجدار",
        quote: "«الظلم عندما يبلغ ذروته تنفجر الجدران، وتفقد يوتوبيا زيفها لتواجه حقيقة الغضب البشري الذي لا يرحم المستبدين».",
        source: "رواية يوتوبيا - المشهد الأخير",
        tags: ["غضب عارم", "تحذير مجتمعي", "بؤس"]
      }
    ];
  }

  // تاريخ موجز للزمن
  if (book.id.includes('brief-history-time')) {
    return [
      {
        title: "تساؤلات الزمن والانفجار العظيم",
        quote: "من أين بدأ الكون؟ وكيف نشأ الزمن؟ رحلة علمية رائدة يبسطها ستيفن هوكينغ لتكشف أسرار الانفجار العظيم ونشأة المادة الأولى.",
        source: "تاريخ موجز للزمن - ستيفن هوكينغ",
        tags: ["فيزياء فلكية", "بداية الكون", "ذكاء كوني"]
      },
      {
        title: "أسرار الثقوب السوداء المظلمة",
        quote: "«الثقوب السوداء ليست سوداء بالكامل؛ بل هي بوابات عملاقة تطوي الزمكان وتطلق أشعة حرارية تخبرنا بأكثر قوانين الطبيعة غموضاً».",
        source: "تاريخ موجز للزمن - نسبية وكمومية",
        tags: ["ثقوب سوداء", "أسرار الجاذبية", "فلك"]
      },
      {
        title: "البحث عن النظرية الموحدة الكبرى",
        quote: "حلم العلماء بجمع فيزياء الكم والنسبية العامة في صيغة رياضية واحدة وبسيطة تفسر كل شيء في هذا الوجود البديع الفسيح.",
        source: "تاريخ موجز للزمن - معادلة الكون والأمل",
        tags: ["نظرية كل شيء", "فلسفة العلم", "عقل مدهش"]
      }
    ];
  }

  // Fallbacks based on categories
  const cat = book.category || 'novels';
  switch (cat) {
    case 'novels':
      return [
        {
          title: "بوابة الخيال والسرد الممتع",
          quote: "«في صفحات الروايات نعيش مئات الحيوات والمغامرات، ونكتشف في كل بطل جزءاً سرياً يعبر عنا تماماً ونجهل وجوده».",
          source: `${title} - عالم الخيال والأدب الرائع`,
          tags: ["دراما وحبكة", "مشاعر صادقة", "شغف السرد"]
        },
        {
          title: "حبكة الصراع والتحولات الإنسانية",
          quote: "عقدة تلو عقدة ومفاجآت ترسم مصائر أبطال الرواية، لتمتزج مشاعر الحزن والأمل في سرد أدبي يخطف الأنفاس والوجدان.",
          source: `${title} - صراع الأبطال والقدر`,
          tags: ["مفاجآت ممتعة", "عمق إنساني", "تأثير"]
        },
        {
          title: "العبرة والختام الخالد للقصة",
          quote: "تنتهي الصفحات وتبقى الشخصيات محفورة في الذاكرة، لتمنحنا حكمة عاطفية وتجربة عمر تضاف إلى أيامنا بسحر الأدب والبيان.",
          source: `${title} - المشهد الختامي العظيم`,
          tags: ["بصيرة أدبية", "خيال لا ينتهي", "أثر خالد"]
        }
      ];
    case 'history':
      return [
        {
          title: "منارة الماضي وعبر الحضارات القديمة",
          quote: "«قراءة التاريخ ليست مجرد سرد للأحداث والقصص الغابرة؛ بل هي جدارية العقل البشري وبوصلة الأمم لمعرفة طريق المستقبل».",
          source: `${title} - جدارية التاريخ وعبر الأمم`,
          tags: ["حضارات منسية", "تاريخ وعبرة", "عبق الماضي"]
        },
        {
          title: "صعود الممالك وصراعات الملوك الكبار",
          quote: "كيف صعد الفاتحون وبنيت الامبراطوريات العظمى؟ وكيف تهاوت قلاع الترف والغرور تحت وطأة الزمن والسنن الكونية الثابتة؟",
          source: `${title} - صعود وسقوط الممالك`,
          tags: ["استراتيجيات وقادة", "دروس تاريخية", "أسرار"]
        },
        {
          title: "الميراث الإنساني العظيم المستمر",
          quote: "الحضارات تموت وتتحول جزيئاتها لترسم جينات المستقبل. خذ من عبر التاريخ نوراً لتضيء به دروب حياتك المعاصرة.",
          source: `${title} - الميراث والدروس المستفادة`,
          tags: ["حكمة تاريخية", "بصيرة نافذة", "أثر خالد"]
        }
      ];
    case 'science':
      return [
        {
          title: "سحر الاكتشاف والبحث عن الحقيقة",
          quote: "«العلم ليس مجرد أرقام ومعادلات جافة في السطور؛ بل هو طريقة تفكير ملهمة، وتساؤل مستمر يكشف لنا معجزات الكون وأسراره».",
          source: `${title} - بوابة البحث والاستقصاء العلمي`,
          tags: ["تفكير منطقي", "دهشة واكتشاف", "عقل بشري"]
        },
        {
          title: "قوانين الطبيعة البديعة المحيطة بنا",
          quote: "من الذرة الصغيرة المتناهية في الصغر، إلى المجرات الكونية الفسيحة، تترابط القوانين لتصنع سيمفونية الوجود الأكثر دقة وإعجازاً.",
          source: `${title} - دقة وتكامل القوانين الكونية`,
          tags: ["تكامل وانسجام", "بحث علمي مبسط", "تأمل"]
        },
        {
          title: "مستقبل التكنولوجيا وثمار المعرفة",
          quote: "كيف يسهم العلم والاكتشاف في ارتقاء البشرية وتسهيل الحياة وبناء مستقبل مشرق مفعم بالابتكارات والذكاء المدهش؟",
          source: `${title} - ثمار المعرفة والمستقبل السعيد`,
          tags: ["ابتكار وإبداع", "رؤية مستقبلية", "وعي تام"]
        }
      ];
    case 'self-dev':
      return [
        {
          title: "بناء الذات وبداية رحلة الارتقاء",
          quote: "«النمو الحقيقي والشغف العظيم يبدأ عندما تقرر مواجهة مخاوفك اليومية بصدق، فالخطوات الصغيرة تبني مجداً عظيماً لغدك».",
          source: `${title} - مهد التغيير وتحديد الأهداف الإيجابية`,
          tags: ["تغيير مستمر", "إرادة قوية", "طموح لا ينتهي"]
        },
        {
          title: "تنظيم العقل وصناعة التميز الداخلي",
          quote: "كيف تتحكم بمشاعرك وأفكارك وتصنع منها محركات وقود تقودك للانضباط الذاتي والإنتاجية العالية والتفوق المهني والحياتي؟",
          source: `${title} - إدارة الذات والتميز المستمر`,
          tags: ["تنظيم العقل والوقت", "صلابة نفسية", "وعي"]
        },
        {
          title: "بلوغ السكينة والسلام والنجاح المتزن",
          quote: "التوازن والنجاح المالي والعاطفي والاجتماعي هو الثمرة الحقيقية لتطوير الذات، لتنعم براحة البال والرضا العميق الصادق.",
          source: `${title} - ثمرة النجاح والسلام الذاتي`,
          tags: ["سعادة متوازنة", "إنجاز حقيقي", "تأثير مبهر"]
        }
      ];
    case 'religion':
      return [
        {
          title: "بوابة الهدى وسكينة القلب والروح",
          quote: "«إذا امتلأ القلب بيقين الإيمان والرضا الصادق، تلاشت غيوم القلق والهم وتنزلت الطمأنينة لتضيء دروب الحياة الصعبة».",
          source: `${title} - هدى وشفاء للقلوب الحائرة`,
          tags: ["سكينة روحية", "يقين دائم", "إيمان صادق"]
        },
        {
          title: "معالم العبادة والأخلاق الراقية السامية",
          quote: "ربط العبادات بمكارم الأخلاق وحسن المعاملة والوفاء بالعهود، ليبنى إنسان يحب الخير لنفسه وللناس أجمعين في رضا الخالق.",
          source: `${title} - منهج التقوى والمعاملة الحسنة`,
          tags: ["رحمة وتسامح", "أخلاق رفيعة", "صفاء"]
        },
        {
          title: "الارتباط بالله ونور الفلاح الأبدي",
          quote: "دعاء خالص، وذكر مطمئن، وقرب من الرحمن يحفظ قلبك في الدنيا، ويفتح لك أبواب السعادة الأبدية والجنان الخالدة النضرة.",
          source: `${title} - الفلاح والسكينة الخالدة الراقية`,
          tags: ["مناجاة وقرب", "راحة الأرواح", "خلود"]
        }
      ];
    case 'children':
      return [
        {
          title: "عالم المغامرة الممتعة والقصص الجميلة",
          quote: "«بين طيات القصص الممتعة تكمن بذور الخيال الخصب والأخلاق النبيلة التي ترتقي بالوجدان والروح الصاعدة بكل مرح ولعب».",
          source: `${title} - بداية المغامرة والتعلم الممتع الجميل`,
          tags: ["خيال رائع", "ألعاب وقصص", "براءة الأطفال"]
        },
        {
          title: "القيم والمكارم بأسلوب سهل وشيق",
          quote: "مواقف وقصص تعلم أطفالنا الصدق والتعاون وبر الوالدين وحب الأصدقاء بأسلوب سردي مفعم بالبهجة والألوان البراقة الجميلة.",
          source: `${title} - دروس نافعة في ثوب قصة ممتعة`,
          tags: ["تعلم وتسلية", "أخلاق وقيم", "ذكاء خارق"]
        },
        {
          title: "تحفيز العقل والإبداع والذكاء الفطري",
          quote: "أسئلة ذكية وخيالات واسعة تدعو الطفل ليتأمل ويبتكر ويفكر في عالمنا البديع ليكون مبدع الغد ويسهم في بناء غدنا السعيد.",
          source: `${title} - غرس بذور الإبداع وصناعة المستقبل`,
          tags: ["إبداع مبكر", "تفكير مبهر", "فرح ومرح"]
        }
      ];
    default:
      return [
        {
          title: "بوابة المعرفة واستكشاف عوالم القراءة",
          quote: "«كل كتاب تقرؤه وتغوص فيه يمنحك فرصة ذهبية لتعيش حياة جديدة، لتكتسب حكمة وخبرة تضاف إلى رصيد أيامك بكل حب».",
          source: `${title} - باب إلى عوالم المعرفة والوعي`,
          tags: ["إلهام دائم", "معرفة نافعة", "متعة القراءة"]
        },
        {
          title: "عمق الأفكار وثراء المحتوى الإنساني",
          quote: "مفاهيم تثري الفكر، وتدعو للتأمل والنظر في زوايا جديدة للحياة من حولنا، لنبني وعياً مستنيراً يواجه التحديات بكل عقل.",
          source: `${title} - نضج العقل وصقل الفكر المعاصر`,
          tags: ["رؤية متكاملة", "ثراء ثقافي", "نضج"]
        },
        {
          title: "خلاصة الحكمة والأثر المعرفي الخالد",
          quote: "يمنحك الكتاب خلاصة تجارب المؤلفين في سنوات طوال، ليكون زاداً مستمراً يرافقك في دروب عملك وعلاقاتك وتطوير حياتك اليومية.",
          source: `${title} - ثمار الحكمة والخبرات العملية الحياتية`,
          tags: ["تطوير دائم", "بصيرة واعية", "أثر خالد"]
        }
      ];
  }
};

// Beautiful relaxing scales for procedural chime melodies tailored to each category
const MELODY_SCALES: Record<string, number[]> = {
  novels: [220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25], // Deeply nostalgic & emotional A minor
  religion: [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 659.25], // Soft spiritual & serene C major pentatonic
  science: [293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25], // Space/cosmic E minor pentatonic
  history: [220.00, 246.94, 293.66, 329.63, 440.00, 523.25, 587.33], // Ancient, epic, historical minor vibe
  "self-dev": [261.63, 293.66, 349.23, 392.00, 440.00, 523.25, 587.33], // Inspiring and uplifting pentatonic
  children: [392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00], // High-pitched sweet music box chimes
  default: [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33]
};

// Procedural synthesizer generator for immersive offline soundscapes matching category vibes and book themes
class AmbientSoundGenerator {
  private ctx: AudioContext | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private gainNode: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private intervals: any[] = [];
  
  private bookId: string = "";
  private category: string = "";

  constructor(private book: Book) {
    this.bookId = book.id.toLowerCase();
    this.category = book.category || 'novels';
  }

  // Get custom pitch scales representing specific books beautifully
  private getBookScale(): number[] {
    const id = this.bookId;
    if (id.includes('1984')) {
      // Mysterious, retro-digital, dystopian E minor/Locrian tension
      return [164.81, 196.00, 220.00, 233.08, 293.66, 329.63, 392.00];
    }
    if (id.includes('art-of-war')) {
      // Majestic ancient Chinese pentatonic scale (focused & wise)
      return [196.00, 220.00, 261.63, 293.66, 349.23, 392.00, 440.00, 523.25];
    }
    if (id.includes('les-miserables')) {
      // Highly emotional, nostalgic and tragic romantic A minor
      return [220.00, 261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 523.25];
    }
    if (id.includes('hayy-ibn-yaqdhan')) {
      // Reflective, deep naturalistic/mystical C major with wide peaceful intervals
      return [196.00, 261.63, 329.63, 392.00, 523.25, 587.33, 659.25];
    }
    if (id.includes('tawq-al-hamamah')) {
      // Exquisite Andalusian romantic Oud/Phrygian scale
      return [220.00, 246.94, 277.18, 293.66, 329.63, 369.99, 440.00, 493.88];
    }
    if (id.includes('riyad-as-salihin')) {
      // Heavenly, serene and crystal-pure celestial major pentatonic (highly spiritual)
      return [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
    }
    if (id.includes('man-sold-shadow')) {
      // Shady, mystical, psychological Phrygian dominant with an eerie yet charming touch
      return [220.00, 233.08, 277.18, 293.66, 329.63, 349.23, 440.00, 466.16];
    }
    if (id.includes('hundred-years')) {
      // Magical realism, tropical melancholic Harmonic Minor (reoccurring cycles vibe)
      return [220.00, 246.94, 261.63, 293.66, 329.63, 349.23, 415.30, 440.00];
    }
    if (id.includes('atomic-habits') || id.includes('power-of-habit')) {
      // Bright, active, highly organized and motivating G Major pentatonic
      return [293.66, 329.63, 392.00, 440.00, 493.88, 587.33, 659.25];
    }
    if (id.includes('little-prince')) {
      // Celestial, cosmic whimsical Lydian scale (extremely magical music box style)
      return [349.23, 392.00, 440.00, 493.88, 523.25, 587.33, 698.46, 783.99, 880.00];
    }
    if (id.includes('muqaddimah') || id.includes('khaldun')) {
      // Grand epic Hijaz scale of historic wisdom and ancient empires
      return [196.00, 207.65, 246.94, 261.63, 293.66, 311.13, 392.00, 440.00];
    }
    if (id.includes('brief-history-time')) {
      // Futuristic, vast, sparkling cosmic physics E Minor scale
      return [329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 987.77];
    }

    // Default to category scales if not matching specific book
    return MELODY_SCALES[this.category] || MELODY_SCALES.default;
  }

  start() {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      
      this.ctx = new AudioCtx();
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.setValueAtTime(0.01, this.ctx.currentTime);
      this.gainNode.connect(this.ctx.destination);

      this.filter = this.ctx.createBiquadFilter();
      this.filter.connect(this.gainNode);

      // Low pass filter to keep it super cozy and ambient
      this.filter.type = 'lowpass';
      this.filter.frequency.setValueAtTime(450, this.ctx.currentTime);

      // Setup a gorgeous spacey echo / feedback delay effect for notes
      this.delayNode = this.ctx.createDelay(1.5);
      this.delayNode.delayTime.setValueAtTime(0.45, this.ctx.currentTime); // 450ms echo delay
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.setValueAtTime(0.4, this.ctx.currentTime); // 40% feedback

      // Connect delay loop
      this.delayNode.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      this.delayNode.connect(this.gainNode); // Delay feeds back into master gainNode directly for clear echo

      // Tailor lowpass filter uniquely to each book ID if needed (for acoustic room shaping)
      const id = this.bookId;
      if (id.includes('riyad-as-salihin')) {
        this.filter.frequency.setValueAtTime(320, this.ctx.currentTime);
      } else if (id.includes('1984')) {
        this.filter.frequency.setValueAtTime(280, this.ctx.currentTime);
      } else if (id.includes('art-of-war')) {
        this.filter.frequency.setValueAtTime(350, this.ctx.currentTime);
      } else if (id.includes('les-miserables')) {
        this.filter.frequency.setValueAtTime(260, this.ctx.currentTime);
      } else if (id.includes('hayy-ibn-yaqdhan')) {
        this.filter.frequency.setValueAtTime(340, this.ctx.currentTime);
      } else if (id.includes('hundred-years')) {
        this.filter.frequency.setValueAtTime(320, this.ctx.currentTime);
      } else if (id.includes('little-prince')) {
        this.filter.frequency.setValueAtTime(600, this.ctx.currentTime);
      } else if (id.includes('atomic-habits') || id.includes('power-of-habit')) {
        this.filter.frequency.setValueAtTime(500, this.ctx.currentTime);
      } else if (id.includes('muqaddimah') || id.includes('khaldun')) {
        this.filter.frequency.setValueAtTime(300, this.ctx.currentTime);
      } else if (id.includes('brief-history-time')) {
        this.filter.frequency.setValueAtTime(550, this.ctx.currentTime);
      } else {
        // Fallbacks based on categories
        if (this.category === 'novels' || this.category === 'religion') {
          this.filter.frequency.setValueAtTime(300, this.ctx.currentTime);
        } else if (this.category === 'science' || this.category === 'self-dev') {
          this.filter.frequency.setValueAtTime(550, this.ctx.currentTime);
        } else if (this.category === 'history') {
          this.filter.frequency.setValueAtTime(350, this.ctx.currentTime);
        }
      }

      // Start the beautiful procedural melody chime sequence (now upgraded to lovely bird songs!)
      this.startMelodySequence();

      // Add gentle, calm background bird chirps for all books
      this.createBirdChirps();

      // Smoothly ramp up master volume to prevent clicks
      this.gainNode.gain.exponentialRampToValueAtTime(0.35, this.ctx.currentTime + 2.0);
    } catch (e) {
      console.warn("Web Audio API not fully supported or blocked:", e);
    }
  }

  private startMelodySequence() {
    if (!this.ctx || !this.gainNode) return;

    const playBirdSong = () => {
      if (!this.ctx || this.ctx.state === 'suspended' || !this.gainNode) return;
      const now = this.ctx.currentTime;
      const style = Math.floor(Math.random() * 4);
      this.playGorgeousBirdSong(now, style);
    };

    // Trigger initial bird song
    setTimeout(() => {
      playBirdSong();
    }, 600);

    // Play a lovely varied bird song every 2.6 seconds
    const birdInterval = setInterval(playBirdSong, 2600);
    this.intervals.push(birdInterval);
  }

  private playGorgeousBirdSong(now: number, style: number) {
    if (!this.ctx || this.ctx.state === 'suspended' || !this.gainNode) return;

    if (style === 0) {
      // Melodic Canary Warble (rapid sweet notes rising and falling)
      const numChirps = 5 + Math.floor(Math.random() * 4); // 5 to 8 notes
      let timeOffset = 0;
      const baseFreq = 2200 + Math.random() * 400;

      for (let i = 0; i < numChirps; i++) {
        const chirpStart = now + timeOffset;
        const duration = 0.08 + Math.random() * 0.05;

        const osc = this.ctx.createOscillator();
        osc.type = 'sine';

        // High sweet-frequency steps following a musical arc
        const freqMultiplier = [1.0, 1.2, 1.4, 1.25, 1.5, 1.35, 1.6, 1.1][i % 8];
        const noteFreq = baseFreq * freqMultiplier;
        const peakFreq = noteFreq + 400 + Math.random() * 200;

        osc.frequency.setValueAtTime(noteFreq, chirpStart);
        osc.frequency.exponentialRampToValueAtTime(peakFreq, chirpStart + duration * 0.35);
        osc.frequency.exponentialRampToValueAtTime(noteFreq - 150, chirpStart + duration);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, chirpStart);
        // Soft volume for background calmness
        gain.gain.linearRampToValueAtTime(0.02, chirpStart + duration * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, chirpStart + duration);

        osc.connect(gain);
        gain.connect(this.gainNode);
        if (this.delayNode) {
          gain.connect(this.delayNode);
        }

        osc.start(chirpStart);
        osc.stop(chirpStart + duration + 0.05);

        timeOffset += duration + 0.04 + Math.random() * 0.06;
      }
    } else if (style === 1) {
      // Sweet Nightingale Whistle with Vibrato & Trill (Peeee-uuuu-trrrr)
      const duration = 0.5 + Math.random() * 0.3;
      const baseFreq = 1900 + Math.random() * 400;

      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.85, now + duration);

      // Vibrato (frequency modulation) to sound organic
      const vibrato = this.ctx.createOscillator();
      const vibratoGain = this.ctx.createGain();
      vibrato.frequency.setValueAtTime(18 + Math.random() * 8, now); // 18-26 Hz vibrato
      vibratoGain.gain.setValueAtTime(55, now); // vibrato depth

      vibrato.connect(vibratoGain);
      vibratoGain.connect(osc.frequency);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.018, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(this.gainNode);
      if (this.delayNode) {
        gain.connect(this.delayNode);
      }

      vibrato.start(now);
      osc.start(now);

      vibrato.stop(now + duration + 0.05);
      osc.stop(now + duration + 0.05);
    } else if (style === 2) {
      // Wood-Wren Flute-Song (Double-Tone Whistle, lovely and rich)
      const numPulses = 3 + Math.floor(Math.random() * 2); // 3 to 4 dual pulses
      let timeOffset = 0;
      const baseFreq = 1600 + Math.random() * 300;

      for (let i = 0; i < numPulses; i++) {
        const pulseStart = now + timeOffset;
        const duration = 0.15 + Math.random() * 0.1;

        // Two oscillators slightly detuned to create a rich natural "double pipe" vocal tract of a bird
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        osc1.type = 'sine';
        osc2.type = 'sine';

        const freq = baseFreq + (i * 120);
        osc1.frequency.setValueAtTime(freq, pulseStart);
        osc1.frequency.exponentialRampToValueAtTime(freq * 1.15, pulseStart + duration);

        osc2.frequency.setValueAtTime(freq * 1.015 + 8, pulseStart); // Slight detuned octave/harmonic
        osc2.frequency.exponentialRampToValueAtTime(freq * 1.15 * 1.015 + 8, pulseStart + duration);

        const gain1 = this.ctx.createGain();
        const gain2 = this.ctx.createGain();
        gain1.gain.setValueAtTime(0.001, pulseStart);
        gain1.gain.linearRampToValueAtTime(0.012, pulseStart + duration * 0.2);
        gain1.gain.exponentialRampToValueAtTime(0.001, pulseStart + duration);

        gain2.gain.setValueAtTime(0.001, pulseStart);
        gain2.gain.linearRampToValueAtTime(0.008, pulseStart + duration * 0.2);
        gain2.gain.exponentialRampToValueAtTime(0.001, pulseStart + duration);

        osc1.connect(gain1);
        osc2.connect(gain2);

        gain1.connect(this.gainNode);
        gain2.connect(this.gainNode);

        if (this.delayNode) {
          gain1.connect(this.delayNode);
          gain2.connect(this.delayNode);
        }

        osc1.start(pulseStart);
        osc2.start(pulseStart);
        osc1.stop(pulseStart + duration + 0.05);
        osc2.stop(pulseStart + duration + 0.05);

        timeOffset += duration + 0.1;
      }
    } else {
      // Rapid Forest Trill / Happy Roll (Chilp-chilp-chirrr)
      const numPulses = 7 + Math.floor(Math.random() * 5);
      const baseFreq = 2600 + Math.random() * 300;
      let timeOffset = 0;

      for (let i = 0; i < numPulses; i++) {
        const pulseStart = now + timeOffset;
        const duration = 0.025 + Math.random() * 0.01;

        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        // Pitch climbs beautifully
        const freq = baseFreq + (i * 90) + (Math.sin(i * 0.5) * 50);
        osc.frequency.setValueAtTime(freq, pulseStart);
        osc.frequency.linearRampToValueAtTime(freq + 180, pulseStart + duration);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, pulseStart);
        gain.gain.linearRampToValueAtTime(0.018, pulseStart + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, pulseStart + duration);

        osc.connect(gain);
        gain.connect(this.gainNode);
        if (this.delayNode) {
          gain.connect(this.delayNode);
        }

        osc.start(pulseStart);
        osc.stop(pulseStart + duration + 0.05);

        timeOffset += 0.045;
      }
    }
  }

  private createWarmPad(freq1: number, freq2: number) {
    if (!this.ctx || !this.filter) return;

    this.osc1 = this.ctx.createOscillator();
    this.osc1.type = 'triangle';
    this.osc1.frequency.setValueAtTime(freq1, this.ctx.currentTime);

    this.osc2 = this.ctx.createOscillator();
    this.osc2.type = 'sine';
    this.osc2.frequency.setValueAtTime(freq2, this.ctx.currentTime);

    const lfo = this.ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.15, this.ctx.currentTime); // very slow pitch waver
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(2, this.ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(this.osc1.frequency);
    lfoGain.connect(this.osc2.frequency);

    const padGain1 = this.ctx.createGain();
    const padGain2 = this.ctx.createGain();
    padGain1.gain.setValueAtTime(0.2, this.ctx.currentTime);
    padGain2.gain.setValueAtTime(0.15, this.ctx.currentTime);

    this.osc1.connect(padGain1);
    this.osc2.connect(padGain2);

    padGain1.connect(this.filter);
    padGain2.connect(this.filter);

    lfo.start();
    this.osc1.start();
    this.osc2.start();
  }

  private createWaterWaves() {
    if (!this.ctx || !this.filter) return;
    
    // Generate white noise using ScriptProcessor as robust fallback
    const bufferSize = 2 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    // LFO to modulate noise volume to simulate ocean waves or breathing rain
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.1, this.ctx.currentTime); // 10 second loop

    const waveGain = this.ctx.createGain();
    waveGain.gain.setValueAtTime(0.04, this.ctx.currentTime);

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(0.03, this.ctx.currentTime);

    lfo.connect(lfoGain);
    // Connect to the wave gain node parameters directly
    lfoGain.connect(waveGain.gain);

    whiteNoise.connect(this.filter);
    lfo.start();
    whiteNoise.start();
  }

  private createSparkleDrizzle() {
    if (!this.ctx || !this.filter) return;
    
    const playSparkle = () => {
      if (!this.ctx || this.ctx.state === 'suspended' || !this.filter) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200 + Math.random() * 1500, now); // Sweet starry shimmer

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.008, now + 0.1);
      g.gain.exponentialRampToValueAtTime(0.001, now + 2.0);

      osc.connect(g);
      g.connect(this.filter);

      osc.start(now);
      osc.stop(now + 2.1);
    };

    // Initial sparkle
    setTimeout(playSparkle, 1500);

    const sparkleInterval = setInterval(playSparkle, 4500);
    this.intervals.push(sparkleInterval);
  }

  private createDesertWind() {
    if (!this.ctx || !this.filter) return;
    
    // Deep, sweeping pink-noise style wind
    const bufferSize = 2 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    // Rough pink-noise style filter to make it sound warm and wind-like
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      output[i] *= 0.11; // rescue gain
      b6 = white * 0.115926;
    }

    const windSource = this.ctx.createBufferSource();
    windSource.buffer = noiseBuffer;
    windSource.loop = true;

    // A separate bandpass filter specifically for the sweeping wind gust
    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(150, this.ctx.currentTime);
    windFilter.Q.setValueAtTime(2.0, this.ctx.currentTime);

    // LFO to sweep the wind frequency up and down slowly (to sound like howling gusts)
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.08, this.ctx.currentTime); // 12 second sweeping gust

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(80, this.ctx.currentTime); // sweep range +/- 80Hz

    lfo.connect(lfoGain);
    lfoGain.connect(windFilter.frequency);

    const windGain = this.ctx.createGain();
    windGain.gain.setValueAtTime(0.04, this.ctx.currentTime);

    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(this.filter);

    lfo.start();
    windSource.start();
  }

  private createCampfireCrackle() {
    if (!this.ctx || !this.filter) return;

    // Generate crackle bursts using standard oscillator spikes
    const crackleOsc = this.ctx.createOscillator();
    crackleOsc.type = 'sawtooth';
    crackleOsc.frequency.setValueAtTime(10, this.ctx.currentTime);

    const crackleFilter = this.ctx.createBiquadFilter();
    crackleFilter.type = 'bandpass';
    crackleFilter.frequency.setValueAtTime(8000, this.ctx.currentTime);

    const crackleGain = this.ctx.createGain();
    crackleGain.gain.setValueAtTime(0.015, this.ctx.currentTime);

    crackleOsc.connect(crackleFilter);
    crackleFilter.connect(crackleGain);
    crackleGain.connect(this.ctx.destination);

    crackleOsc.start();
  }

  private createBirdChirps() {
    if (!this.ctx || !this.gainNode) return;

    const playChirpGroup = () => {
      if (!this.ctx || this.ctx.state === 'suspended' || !this.gainNode) return;
      const now = this.ctx.currentTime;
      const style = Math.floor(Math.random() * 4);
      this.playGorgeousBirdSong(now, style);
    };

    // Trigger initial chirp
    const initialTimeout = setTimeout(playChirpGroup, 1800);
    this.intervals.push(initialTimeout as any);

    // Periodically play birds chirping every 7 to 11 seconds for extra layered nature depth
    const birdInterval = setInterval(() => {
      playChirpGroup();
    }, 7000 + Math.random() * 4000);
    this.intervals.push(birdInterval);
  }

  stop() {
    try {
      this.intervals.forEach((id) => {
        clearInterval(id);
        clearTimeout(id);
      });
      this.intervals = [];
      if (this.gainNode && this.ctx) {
        this.gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4);
        setTimeout(() => {
          if (this.ctx) {
            this.ctx.close();
          }
        }, 500);
      }
    } catch (e) {
      // Ignored
    }
  }

  resume() {
    try {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    } catch (e) {
      // Ignored
    }
  }
}

export const BookTeaserFeed: React.FC<BookTeaserFeedProps> = ({ book, onClose, onProceedToRead }) => {
  const [muted, setMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [textStage, setTextStage] = useState(0);
  const audioGenRef = useRef<AmbientSoundGenerator | null>(null);
  
  // Memoize cosmic particles to avoid dynamic calculations during fast timer ticks
  const particles = useMemo(() => {
    return Array.from({ length: 18 }).map((_, i) => ({
      id: i,
      size: Math.random() * 3 + 2,
      delay: Math.random() * 8,
      duration: Math.random() * 12 + 8,
      left: Math.random() * 100,
    }));
  }, []);
  
  // Get all three slides for this book
  const slides = getTeaserSlides(book);

  // Total duration of feed reel in seconds (30.0s total, 10.0s per slide)
  const FEED_DURATION = 30.0; 

  // Initialize and auto-play synthesizers
  useEffect(() => {
    const generator = new AmbientSoundGenerator(book);
    audioGenRef.current = generator;
    
    // Attempt play on first click or automatically
    generator.start();

    return () => {
      generator.stop();
    };
  }, [book.id]);

  // Handle auto-progress timeline without resetting interval on progress tick
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        const increment = (40 / (FEED_DURATION * 1000)) * 100;
        const nextProgress = Math.min(prev + increment, 100);

        // Advance slide index based on progress (0-33.3%, 33.3-66.6%, 66.6-100%)
        if (nextProgress < 33.33) {
          setTextStage(0);
        } else if (nextProgress >= 33.33 && nextProgress < 66.66) {
          setTextStage(1);
        } else {
          setTextStage(2);
        }

        if (nextProgress >= 100) {
          clearInterval(interval);
          onProceedToRead(); // Auto transition to book reading after the story completes
        }

        return nextProgress;
      });
    }, 40);

    return () => clearInterval(interval);
  }, [isPlaying, FEED_DURATION]);

  // Attempt to resume audio context on any user interaction (essential for browser autoplay security policy)
  useEffect(() => {
    const resumeAudio = () => {
      if (audioGenRef.current) {
        audioGenRef.current.resume();
      }
    };
    window.addEventListener('click', resumeAudio);
    window.addEventListener('touchstart', resumeAudio);
    return () => {
      window.removeEventListener('click', resumeAudio);
      window.removeEventListener('touchstart', resumeAudio);
    };
  }, []);

  const toggleSound = () => {
    if (!muted) {
      if (audioGenRef.current) {
        audioGenRef.current.stop();
      }
    } else {
      // Restart soundscapes
      const generator = new AmbientSoundGenerator(book);
      audioGenRef.current = generator;
      generator.start();
    }
    setMuted(!muted);
  };

  // Next and Previous manual slide navigation helpers
  const handleNextSlide = () => {
    if (textStage < 2) {
      const nextStage = textStage + 1;
      setTextStage(nextStage);
      setProgress(nextStage * 33.34);
    } else {
      onProceedToRead();
    }
  };

  const handlePrevSlide = () => {
    if (textStage > 0) {
      const prevStage = textStage - 1;
      setTextStage(prevStage);
      setProgress(prevStage * 33.34);
    }
  };

  // Get elegant visual theme colors matching book category
  const getReelTheme = () => {
    const cat = book.category || 'novels';
    switch (cat) {
      case 'novels':
        return {
          glow: 'from-[#8A2BE2]/40 via-[#C084FC]/25 to-indigo-900/40',
          gradient: 'from-purple-950/80 via-slate-950/90 to-purple-950/80',
          particle: 'bg-purple-300',
          accent: 'text-[#C084FC]'
        };
      case 'history':
        return {
          glow: 'from-amber-600/30 via-stone-800/20 to-yellow-900/30',
          gradient: 'from-stone-950/80 via-amber-950/90 to-slate-950/80',
          particle: 'bg-amber-400',
          accent: 'text-amber-400'
        };
      case 'science':
        return {
          glow: 'from-cyan-500/30 via-slate-900/20 to-blue-900/30',
          gradient: 'from-slate-950/90 via-blue-950/80 to-slate-950/90',
          particle: 'bg-cyan-300',
          accent: 'text-cyan-400'
        };
      case 'self-dev':
        return {
          glow: 'from-emerald-500/30 via-teal-900/20 to-zinc-900/30',
          gradient: 'from-[#070B1A]/90 via-emerald-950/40 to-slate-950/90',
          particle: 'bg-emerald-300',
          accent: 'text-emerald-400'
        };
      case 'religion':
        return {
          glow: 'from-blue-600/30 via-indigo-950/20 to-slate-950/30',
          gradient: 'from-slate-950/95 via-indigo-950/80 to-slate-950/95',
          particle: 'bg-sky-200',
          accent: 'text-sky-300'
        };
      default:
        return {
          glow: 'from-rose-500/30 via-pink-900/20 to-indigo-900/30',
          gradient: 'from-[#070B1A]/90 via-rose-950/40 to-slate-950/90',
          particle: 'bg-rose-300',
          accent: 'text-rose-400'
        };
    }
  };

  const theme = getReelTheme();
  const currentSlide = slides[textStage] || slides[0];

  return (
    <div className="absolute inset-0 bg-[#070B1A] z-50 overflow-hidden flex flex-col justify-between font-sans text-right select-none" dir="rtl">
      
      {/* 3D Cosmic / Cinematic Particle Background Canvas Fallback */}
      <div className={`absolute inset-0 bg-gradient-to-b ${theme.gradient} overflow-hidden pointer-events-none z-0`}>
        {/* Atmospheric moving nebula light auras */}
        <div className={`absolute top-[-20%] left-[-20%] w-[140%] h-[140%] bg-gradient-to-tr ${theme.glow} rounded-full blur-[120px] mix-blend-screen opacity-70 animate-[pulse_12s_infinite]`} />
        <div className="absolute bottom-[-10%] right-[-10%] w-[80%] h-[80%] bg-blue-500/10 rounded-full blur-[100px] opacity-40 animate-[pulse_8s_infinite]" />

        {/* Cinematic falling starry particles simulating floating dust / space */}
        <div className="absolute inset-0 overflow-hidden opacity-40">
          {particles.map((p) => (
            <div
              key={p.id}
              className={`absolute rounded-full ${theme.particle} blur-[0.5px]`}
              style={{
                width: `${p.size}px`,
                height: `${p.size}px`,
                top: '-10px',
                left: `${p.left}%`,
                animation: `fall ${p.duration}s linear infinite`,
                animationDelay: `${p.delay}s`
              }}
            />
          ))}
        </div>

        {/* Vintage Vignette Overlay */}
        <div className="absolute inset-0 bg-radial-vignette opacity-80 pointer-events-none" />
      </div>

      {/* Top Header Layer: Segmented progress lines and actions */}
      <div className="relative z-10 w-full px-4 pt-6 flex flex-col gap-4">
        {/* Instagram/Reels style segmented progress bar */}
        <div className="w-full grid grid-cols-3 gap-1.5 px-1">
          {[0, 1, 2].map((idx) => {
            let segProgress = 0;
            if (progress > (idx + 1) * 33.33) {
              segProgress = 100;
            } else if (progress < idx * 33.33) {
              segProgress = 0;
            } else {
              segProgress = ((progress - idx * 33.33) / 33.33) * 100;
            }

            return (
              <div key={idx} className="h-1 bg-white/15 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-[#C084FC] to-[#3B82F6] transition-all duration-75 rounded-full"
                  style={{ width: `${segProgress}%` }}
                />
              </div>
            );
          })}
        </div>

        {/* Controls Row */}
        <div className="flex items-center justify-between">
          {/* Right: Quick close back button */}
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-black/60 transition-colors cursor-pointer active:scale-95"
          >
            <ArrowRight className="w-5 h-5" />
          </button>

          {/* Center: Live indicator label */}
          <div className="px-3 py-1 bg-white/10 border border-white/10 backdrop-blur-md rounded-full flex items-center gap-1.5 text-white text-[10px] font-bold animate-pulse">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>عرض تمثيلي: {currentSlide.title}</span>
          </div>

          {/* Left: Sound mute button */}
          <button 
            onClick={toggleSound}
            className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-black/60 transition-colors cursor-pointer active:scale-95"
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>
      </div>

      {/* Central Screen: Immersive vertical book display and dynamic highlights */}
      <div className="relative z-10 flex-grow flex flex-col items-center justify-center px-6 text-center">
        
        {/* Left & Right invisible click/tap navigation zones */}
        <div className="absolute inset-x-0 top-20 bottom-24 flex z-20 pointer-events-auto">
          {/* Right half of screen for previous slide (in RTL) */}
          <div 
            onClick={handlePrevSlide}
            className="w-1/2 h-full cursor-w-resize active:bg-white/5 transition-colors duration-150 rounded-r-3xl flex items-center justify-start pl-4 group"
            title="المشهد السابق"
          >
            <div className="w-8 h-8 rounded-full bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <ArrowRight className="w-4 h-4 text-white/70" />
            </div>
          </div>

          {/* Left half of screen for next slide (in RTL) */}
          <div 
            onClick={handleNextSlide}
            className="w-1/2 h-full cursor-e-resize active:bg-white/5 transition-colors duration-150 rounded-l-3xl flex items-center justify-end pr-4 group"
            title="المشهد التالي"
          >
            <div className="w-8 h-8 rounded-full bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <ArrowLeft className="w-4 h-4 text-white/70" />
            </div>
          </div>
        </div>

        {/* Immersive Float-up Book Badge */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="relative w-28 aspect-[3/4.4] rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] border border-white/15 mb-6 z-10"
        >
          {/* Glass gleam effect */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent -translate-x-full animate-[shimmer_3s_infinite] z-10" />
          <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover scale-100" />
        </motion.div>

        {/* Animated Arabic Famous Quote / Reels captions style */}
        <div className="w-full max-w-sm min-h-[160px] flex flex-col items-center justify-center z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={textStage}
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.02, y: -10 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col items-center justify-center gap-3 px-2"
            >
              {/* Sparkle glowing Quote icon */}
              <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                <Quote className="w-4 h-4 text-amber-300" />
              </div>

              {/* Slide Scene Indicator */}
              <span className="text-[10px] font-bold text-amber-300 tracking-wider flex items-center gap-1">
                {currentSlide.title} ({textStage + 1}/3)
              </span>

              {/* Glowing Arabic typography quote text */}
              <p className="text-sm font-extrabold text-white leading-relaxed tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] text-shadow filter min-h-[50px]">
                « {currentSlide.quote} »
              </p>

              {/* Book title and author source indicator */}
              <span className={`text-[10px] font-bold tracking-widest mt-1 uppercase ${theme.accent} bg-white/5 border border-white/5 px-2.5 py-1 rounded-full backdrop-blur-sm`}>
                {currentSlide.source}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Horizontal tags capsules */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex items-center gap-1.5 justify-center mt-6 flex-wrap z-10"
        >
          {currentSlide.tags.map((tag, idx) => (
            <span key={idx} className="px-2 py-0.5 bg-white/5 border border-white/5 rounded-full text-[9px] font-semibold text-slate-300">
              #{tag}
            </span>
          ))}
        </motion.div>
      </div>

      {/* Bottom Row Layer: Call to actions and tap guide */}
      <div className="relative z-30 w-full px-5 pb-8 flex flex-col gap-3">
        {/* Pause / Play interactive screen guide prompt */}
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="text-center text-[10px] font-bold text-slate-400 mb-2 flex items-center justify-center gap-1.5 cursor-pointer hover:text-white transition-colors"
        >
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          <span>{isPlaying ? 'انقر لإيقاف الفيد مؤقتًا | اضغط على الأطراف للتنقل بين المشاهد' : 'انقر لاستئناف تشغيل الفيد'}</span>
        </button>

        {/* Main CTA: Skip presentation and start reading now */}
        <button
          onClick={onProceedToRead}
          className="w-full h-12 bg-gradient-to-r from-[#8A2BE2] via-[#C084FC] to-[#3B82F6] hover:opacity-95 active:scale-95 transition-all text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-[0_5px_20px_rgba(138,43,226,0.35)]"
        >
          <BookOpen className="w-4 h-4 text-white" />
          <span>ابدأ قراءة الكتاب الآن</span>
        </button>
      </div>

      {/* Embedded falling animation stylesheet logic directly within React */}
      <style>{`
        @keyframes fall {
          0% {
            transform: translateY(-20px) rotate(0deg);
            opacity: 0;
          }
          10% {
            opacity: 0.7;
          }
          90% {
            opacity: 0.7;
          }
          100% {
            transform: translateY(110vh) rotate(360deg);
            opacity: 0;
          }
        }
        .bg-radial-vignette {
          background: radial-gradient(circle, transparent 30%, rgba(7,11,26,0.92) 100%);
        }
      `}</style>
    </div>
  );
};
