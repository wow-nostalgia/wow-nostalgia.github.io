// Переклад назв босів, предметів, класів і спеціалізацій ICC/RS українською —
// джерело: офіційна російська локалізація Blizzard (єдина існуюча non-EN
// локалізація 3.3.5a; боси/предмети витягнуті з AzerothCore world DB
// locales_item.sql / creature_template_locale.sql, класи/спеки — усталена
// термінологія), адаптована на українську вручну. Офіційного українського
// клієнта WoW не існує. Це чернетка — можливі неточності, з часом
// виправляються вручну. Ключі/дані для зіставлення з data/*.json і URL-
// параметрами завжди лишаються англійською — переклад застосовується лише
// на рівні відображення.

const BOSS_NAMES_UK = {
  "Lord Marrowgar": "Лорд Ребрад",
  "Lady Deathwhisper": "Леді Смертний Шепіт",
  "Gunship Battle": "Повітряний Бій",
  "Deathbringer Saurfang": "Саурфанг Смертоносний",
  "Festergut": "Тухлопуз",
  "Rotface": "Гниломорд",
  "Professor Putricide": "Професор Мерзоцид",
  "Blood Prince Council": "Рада кривавих принців",
  "Blood-Queen Lana'thel": "Кривава королева Лана'тель",
  "Valithria Dreamwalker": "Валітрія Сновида",
  "Sindragosa": "Синдрагоса",
  "The Lich King": "Король-ліч",
  "Halion": "Халіон"
};

const ITEM_NAMES_UK = {
  "Invincible's Reins": "Повіддя Незборимого",
  "Armored Bloodwing": "Броньований Кровокрил",
  "Cryptmaker": "Творець гробниць",
  "Band of the Bone Colossus": "Перстень кістяного колосса",
  "Frostbitten Fur Boots": "Обледенілі хутряні чоботи",
  "Gendarme's Cuirass": "Панцир жандарма",
  "Snowserpent Mail Helm": "Кольчужний шолом поземки",
  "Bracers of Dark Reckoning": "Наручі темної відплати",
  "Legguards of Lost Hope": "Набедреники втраченої надії",
  "Marrowgar's Frigid Eye": "Холодне око Ребрада",
  "Frozen Bonespike": "Застиглий кістяний шип",
  "Bone Sentinel's Amulet": "Амулет кістяного вартового",
  "Bulwark of Smouldering Steel": "Сила тліючої сталі",
  "Loop of the Endless Labyrinth": "Перстень нескінченного лабіринту",
  "Crushing Coldwraith Belt": "Пояс нищівного холодного духу",
  "Handguards of Winter's Respite": "Бойові рукавиці зимової відлиги",
  "Rusted Bonespike Pauldrons": "Заіржавіле наплічне з кістяних шипів",
  "Fal'inrush, Defender of Quel'thalas": "Фал'інраш, Захисник Кель'Таласу",
  "Heartpierce": "Серцекол",
  "Blood-Soaked Saronite Stompers": "Закривавлені високі саронітові чоботи",
  "Juggernaut Band": "Перстень сліпого поклоніння",
  "Broken Ram Skull Helm": "Шолом із проламаного баранячого черепа",
  "Cultist's Bloodsoaked Spaulders": "Змочений кров'ю наплічник сектанта",
  "Leggings of Northern Lights": "Поножі північного сяйва",
  "Ahn'kahar Onyx Neckguard": "Оніксове військове намисто Ан'кахара",
  "Ring of Maddening Whispers": "Перстень шепоту, що зводить з розуму",
  "Shoulders of Mercy Killing": "Наплічники вбивства з милосердя",
  "Nibelung": "Нібелунг",
  "Necrophotic Greaves": "Некрофотичні наголінники",
  "The Lady's Brittle Bracers": "Легкі дамські наручі",
  "Fallen Lord's Handguards": "Бойові рукавиці занепалого володаря",
  "Deathwhisper Raiment": "Вбрання Леді Смертного Шепоту",
  "Mithrios, Bronzebeard's Legacy": "Мітріос, спадок Бронзобородого",
  "Shadowvault Slayer's Cloak": "Плащ вбивці Похмурого Склепіння",
  "Skeleton Lord's Circle": "Перстень володаря скелетів",
  "Scourge Hunter's Vambraces": "Важкі наручі мисливця Бича",
  "Ikfirus's Sack of Wonder": "Дивовижний мішок Ікфірія",
  "Polar Bear Claw Bracers": "Наручі з пазурів північного ведмедя",
  "Boneguard Commander's Pauldrons": "Наплічник кістяного командира",
  "Amulet of the Silent Eulogy": "Амулет безмовного надгробного слова",
  "Corp'rethar Ceremonial Crown": "Корпретарська церемоніальна корона",
  "Ring of Rapid Ascent": "Перстень стрімкого піднесення",
  "Boots of Unnatural Growth": "Чоботи надприродного росту",
  "Waistband of Righteous Fury": "Бойовий пояс праведної люті",
  "Gunship Captain's Mittens": "Напівперчатки капітана артилерії",
  "Havoc's Call, Blade of Lordaeron Kings": "Поклик хаосу, сокира королів Лордерону",
  "Greatcloak of the Turned Champion": "Теплий плащ оберненого захисника",
  "Belt of the Blood Nova": "Пояс кільця крові",
  "Rib Spreader": "Остеотом",
  "Winding Sheet": "Розвіюваний саван",
  "Raging Behemoth's Shoulderplates": "Латні наплічники лютого чудовиська",
  "Aldriana's Gloves of Secrecy": "Рукавиці потаємності Алдріани",
  "Dual-Bladed Pauldrons": "Наплічник загострених лез",
  "Bile-Encrusted Medallion": "Вкритий жовчю медальйон",
  "Blightborne Warplate": "Гнилостійкі бойові лати",
  "Seal of Many Mouths": "Печатка сонму ротів",
  "Helm of the Elder Moon": "Шолом старого місяця",
  "Rot-Resistant Breastplate": "Стійка до гниття кіраса",
  "Trauma": "Травма",
  "Bloodsunder's Bracers": "Наручі Кровосмерчу",
  "Death Surgeon's Sleeves": "Рукави акушера смерті",
  "Corpse-Impaling Spike": "Шип для проштрикування трупів",
  "Zod's Repeating Longbow": "Самозарядний довгий лук Зода",
  "Black Bruise": "Чорний забійник",
  "Belt of Broken Bones": "Пояс зламаних кісток",
  "Fleshrending Gauntlets": "Рукавиці, що роздирають плоть",
  "Carapace of Forgotten Kings": "Панцир забутих королів",
  "Distant Land": "Далека земля",
  "Leather of Stitched Scourge Parts": "Штани зі шкіри воїнів Бича",
  "Gangrenous Leggings": "Омертвілі поножі",
  "Plaguebringer's Stained Pants": "Заплямовані штани розповсюджувача чуми",
  "Horrific Flesh Epaulets": "Жахливі еполети з плоті",
  "Faceplate of the Forgotten": "Личина забутих",
  "Holiday's Grace": "Святкове чарування",
  "Plague Scientist's Boots": "Чоботи дослідника чуми",
  "Lingering Illness": "Затяжна хвороба",
  "Unclean Surgical Gloves": "Брудні хірургічні рукавиці",
  "Icecrown Glacial Wall": "Мерзла стіна крижаної цитаделі",
  "Astrylian's Sutured Cinch": "Стьобаний кушак Астриліана",
  "Rigormortis": "Трупне задубіння",
  "Professor's Bloodied Smock": "Закривавлена хламида професора",
  "Glorenzelg, High-Blade of the Silver Hand": "Глоренцельг, священний клинок Срібної Длані",
  "Treads of the Wasteland": "Ботфорти Пусток",
  "Landsoul's Horned Greathelm": "Великий рогатий шолом Лендсоула",
  "Geistlord's Punishment Sack": "Мішок для страти верховного упиря",
  "Royal Crimson Cloak": "Королівський багряний плащ",
  "Taldaram's Plated Fists": "Латні бойові рукавиці Талдарама",
  "Valanar's Other Signet Ring": "Другий перстень-печатка Валанара",
  "Shoulders of Frost-Tipped Thorns": "Наплічники обледенілих шипів",
  "Sanguine Silk Robes": "Закривавлені шовкові одіяння",
  "Shadow Silk Spindle": "Котушка тіньового шовку",
  "Incarnadine Band of Mending": "Криваво-червоний перстень лікування",
  "Crypt Keeper's Bracers": "Наручі хранителя таємниці",
  "San'layn Ritualist Gloves": "Рукавиці ритуаліста Сан'лейна",
  "Mail of Crimson Coins": "Обладунок багряних монет",
  "Bloodfall": "Кривава безодня",
  "Last Word": "Останнє бажання",
  "Lana'thel's Chain of Flagellation": "Ланцюг катувань Лана'тель",
  "Dying Light": "Згасаюче Світло",
  "Blood Queen's Crimson Choker": "Багряне кольє Кривавої королеви",
  "Lungbreaker": "Пробивач легень",
  "Keleseth's Seducer": "Спокусник Келесета",
  "Devium's Eternally Cold Ring": "Вічно холодний перстень Девія",
  "Frostbrood Sapphire Ring": "Сапфіровий перстень крижаного роду",
  "Coldwraith Links": "Пута холодного духу",
  "Anub'ar Stalker's Gloves": "Рукавиці ануб'арського мисливця",
  "Grinning Skull Greatboots": "Великі чоботи вишкіреного черепа",
  "Scourge Reaver's Legplates": "Ножні лати грабіжника Бича",
  "Noose of Malachite": "Малахітова петля",
  "Leggings of Dying Candles": "Поножі догораючих свічок",
  "Snowstorm Helm": "Шолом завірюхи",
  "Frostbinder's Shredded Cape": "Подерта накидка повелителя льоду",
  "Toskk's Maximized Wristguards": "Величезні накулачники Тоскка",
  "Sliver of Pure Ice": "Скалка найчистішого льоду",
  "Muradin's Spyglass": "Підзорна труба Мурадіна",
  "Unidentifiable Organ": "Невідомий орган",
  "Whispering Fanged Skull": "Шепітний іклатий череп",
  "Tiny Abomination in a Jar": "Мініатюрне поганище в колбі",
  "Corpse Tongue Coin": "Монета на удачу",
  "Dislodged Foreign Object": "Об'єкт з іншого виміру",
  "Bauble of True Blood": "Підвіска істинної крові",
  "Althor's Abacus": "Рахівниця Алтора",
  "Phylactery of the Nameless Lich": "Талісман безіменного ліча",
  "Sindragosa's Flawless Fang": "Бездоганне ікло Синдрагози",
  "Deathbringer's Will": "Воля Смертоносного",
  "Scourgeborne Waraxe": "Викувана Бичем сокира",
  "Bloodvenom Blade": "Клинок отруєної крові",
  "Nerub'ar Stalker's Cord": "Шнурований ремінь неруб'арського ловця",
  "Might of Blight": "Сила Гнилі",
  "Bryntroll, the Bone Arbiter": "Бринтролль, Кістяний Суддя",
  "Boots of the Funeral March": "Чоботи похоронного маршу",
  "Bracers of Eternal Dreaming": "Наручі вічних мрій",
  "Robe of the Waking Nightmare": "Одіяння кошмару, що пробуджується",
  "Sindragosa's Cruel Claw": "Пазур жорстокості Синдрагози",
  "Sundial of Eternal Dusk": "Сонячний годинник вічного присмерку",
  "Memory of Malygos": "Пам'ять Малігоса",
  "Oathbinder, Charge of the Ranger-General": "Хранитель клятв, алебарда очільника слідопитів",
  "Heaven's Fall, Kryss of a Thousand Lies": "Падіння Небес, кріс вічної брехні",
  "Bloodsurge, Kel'Thuzad's Blade of Agony": "Приплив Крові, клинок агонії Кел'Тузада",
  "Royal Scepter of Terenas II": "Королівський скіпетр Теренаса II",
  "Archus, Greatstaff of Antonidas": "Аркус, великий посох Антонідаса",
  "Nightmare Ender": "Позбавлення від кошмарів",
  "Bone Warden's Splitter": "Дробитель кістяного вартового",
  "Bonebreaker Scepter": "Скіпетр кісткодробильника",
  "Citadel Enforcer's Claymore": "Клеймор охоронця цитаделі",
  "Linked Scourge Vertebrae": "Переплетений хребет воїна Бича",
  "Marrowgar's Scratching Choker": "Колючий нашийник Ребрада",
  "Shawl of Nerubian Silk": "Шаль з неруб'ського шовку",
  "Frost Needle": "Крижана голка",
  "Ancient Skeletal Boots": "Древні кістяні чоботи",
  "Cord of the Patronizing Practitioner": "Шнурований ремінь дбайливого лікаря",
  "Coldwraith Bracers": "Наручі холодного духу",
  "Corrupted Silverplate Leggings": "Осквернені срібні латні поножі",
  "Njorndar Bone Bow": "Ньорндарський кістяний лук",
  "Handgrips of Frost and Sleet": "Бойові рукавиці з льоду й мокрого снігу",
  "Soulthief's Braided Belt": "Плетений пояс викрадача душ",
  "Deathspeaker Zealot's Helm": "Шолом вісника смерті — ревнителя",
  "Chestguard of the Frigid Noose": "Нагрудний обладунок холодних уз",
  "Scourgelord's Baton": "Жезл Повелителя Бича",
  "Sister's Handshrouds": "Сестринські мітенки",
  "Boots of the Frozen Seed": "Чоботи вимерзлого насіння",
  "Deathspeaker Disciple's Belt": "Пояс вісника смерті — учня",
  "Bracers of Dark Blessings": "Наручі темних благословінь",
  "Ghoul Commander's Cuirass": "Панцир очільника вурдалаків",
  "Frost Giant's Cleaver": "Колун сніжного велетня",
  "Bone Drake's Enameled Boots": "Емальовані чоботи крижаного дракона",
  "Icecrown Rampart Bracers": "Наручі крижаного бастіону",
  "Abomination's Bloody Ring": "Закривавлений перстень поганища",
  "Saronite Gargoyle Cloak": "Плащ саронітової горгулії",
  "Pauldrons of Lost Hope": "Наплічник втраченої надії",
  "Midnight Sun": "Опівнічне сонце",
  "Neverending Winter": "Вічна зима",
  "Cord of Dark Suffering": "Шнурований ремінь темного страждання",
  "Bracers of Pale Illumination": "Наручі блідого світіння",
  "Ice-Reinforced Vrykul Helm": "Укріплений льодом врайкульський шолом",
  "Ramaladni's Blade of Culling": "Клинок очищення Рамаладні",
  "Scourge Stranglers": "Душителі Бича",
  "Hauberk of a Thousand Cuts": "Хауберк тисячі порізів",
  "Blade-Scored Carapace": "Вищерблений панцир",
  "Gargoyle Spit Bracers": "Наручі плювка горгулії",
  "Saurfang's Cold-Forged Band": "Загартований льодом перстень Саурфанга",
  "Icecrown Spire Sandals": "Сандалі крижаного шпиля",
  "Mag'hari Chieftain's Staff": "Посох вождя маг'харів",
  "Leggings of Unrelenting Blood": "Поножі нескінченного кровопролиття",
  "Thaumaturge's Crackling Cowl": "Іскристий каптур чудотворця",
  "Deathforged Legplates": "Ножні лати з Кузні Смерті",
  "Soulcleave Pendant": "Підвіска розколотої душі",
  "Gutbuster": "Випорожнювач кишок",
  "Festering Fingerguards": "Наперстки гниття",
  "Taldron's Long Neglected Boots": "Нечищені високі чоботи Талдрона",
  "Precious's Putrid Collar": "Прогнилий нашийник Прелесті",
  "Plague-Soaked Leather Leggings": "Просочені чумою шкіряні поножі",
  "Cloak of Many Skins": "Багатошаровий шкіряний плащ",
  "Abracadaver": "Абракадавр",
  "Festergut's Gaseous Gloves": "Газові рукавиці Тухлопуза",
  "Wrists of Septic Shock": "Накулачники септичного шоку",
  "Signet of Putrefaction": "Печатка гниття",
  "Bloodstained Surgeon's Shoulderguards": "Наплічні щитки кривавого хірурга",
  "Kilt of Untreated Wounds": "Кілт відкритих ран",
  "Shaft of Glacial Ice": "Стрижень прозорого льоду",
  "Gluth's Fetching Knife": "Точний ніж Глута",
  "Flesh-Shaper's Gurney Strap": "Ремінець творця плоті",
  "Rotface's Rupturing Ring": "Руйнівний перстень Гниломорда",
  "Taldron's Short-Sighted Helm": "Шолом Талдрона, що заважає огляду",
  "Abomination Knuckles": "Кастет поганища",
  "Lockjaw": "Правець",
  "Gloves of Broken Fingers": "Рукавиці зламаних пальців",
  "Shuffling Shoes": "Чоботи, що шаркають",
  "Ether-Soaked Bracers": "Наручі ефірного занурення",
  "Choker of Filthy Diamonds": "Кольє з порочних діамантів",
  "Chestguard of the Failed Experiment": "Нагрудний обладунок провального експерименту",
  "The Facelifter": "Пластичний хірург",
  "Flesh-Carving Scalpel": "Скальпель для краяння плоті",
  "Infected Choker": "Заражене кольє",
  "Discarded Bag of Entrails": "Викинутий мішок нутрощів",
  "Scalpel-Sharpening Shoulderguards": "Скальпельні наплічні щитки",
  "Shoulderpads of the Morbid Ritual": "Наплічні пластини огидного ритуалу",
  "Pendant of Split Veins": "Підвіска роздвоєних вен",
  "Cauterized Cord": "Тавровий шнурований ремінь",
  "Chestplate of Septic Stitches": "Бригантина зараження крові",
  "Rippling Flesh Kilt": "Кілт з пульсуючої плоті",
  "Shoulders of Ruinous Senility": "Наплічники згубної немочі",
  "Soulbreaker": "Душогуб",
  "Hersir's Greatspear": "Великий спис Герсіра",
  "Taldaram's Soft Slippers": "М'які туфлі Талдарама",
  "Thrice Fanged Signet": "Печатка потрійних іклів",
  "Battle-Maiden's Legguards": "Набедреники войовниці",
  "Blood-Drinker's Girdle": "Ремінь кровопивці",
  "Wand of Ruby Claret": "Жезл багряної крові",
  "Bloodsoul Raiment": "Вбрання кривавого духу",
  "Pale Corpse Boots": "Чоботи блідого трупа",
  "Cerise Coiled Ring": "Плетений рубіновий перстень",
  "Heartsick Mender's Cape": "Накидка зажуреного цілителя",
  "Spaulders of the Blood Princes": "Наплічник Кривавих принців",
  "Bloodsipper": "Кровоглот",
  "Stakethrower": "Списомет",
  "Throatrender Handguards": "Бойові рукавиці, що роздирають горлянку",
  "Seal of the Twilight Queen": "Печатка королеви сутінків",
  "Collar of Haughty Disdain": "Нашийник найвищої зневаги",
  "Ivory-Inlaid Leggings": "Інкрустовані бивневою кісткою поножі",
  "Chestguard of Siphoned Elements": "Нагрудний обладунок перелитих стихій",
  "Shoulderpads of the Searing Kiss": "Наплічні пластини обпалюючого поцілунку",
  "Lana'thel's Bloody Nail": "Кривавий ніготь Лана'тель",
  "Cowl of Malefic Repose": "Каптур згубного спокою",
  "Tightening Waistband": "Стягувальний бойовий пояс",
  "Veincrusher Gauntlets": "Веноріжучі рукавиці",
  "Dreamhunter's Carbine": "Карабін мисливця снів",
  "Oxheart": "Бичаче серце",
  "Taiga Bindings": "Наручники тайги",
  "Ironrope Belt of Ymirjar": "Імір'ярський пояс із залізної нитки",
  "Skinned Whelp Shoulders": "Наплічники зі шкіри дракончика",
  "Legguards of the Twisted Dream": "Набедреники кошмарного сну",
  "Sister Svalna's Aether Staff": "Ефірний посох Сестри Свални",
  "Stormbringer Gloves": "Рукавиці вісника шторму",
  "Lich Wrappings": "Довгий плащ ліча",
  "Sister Svalna's Spangenhelm": "Каркасний шолом Сестри Свални",
  "Emerald Saint's Spaulders": "Смарагдовий наплічник святого",
  "Leggings of the Refracted Mind": "Поножі зламаного розуму",
  "Rimetooth Pendant": "Підвіска інеєвого візерунку",
  "Etched Dragonbone Girdle": "Гравірований ремінь з драконячої кістки",
  "Vambraces of the Frost Wyrm Queen": "Важкі наручі королеви крижаних зміїв",
  "Splintershard": "Розщеплений уламок",
  "Wyrmwing Treads": "Ботфорти драконячого крила",
  "Legplates of Aetheric Strife": "Ножні лати небесної ворожнечі",
  "Scourge Fanged Stompers": "Високі шиповані черевики Бича",
  "Bleak Coldarra Carver": "Холодний хладаррський різак",
  "Icicle Shapers": "Полірувальники бурульок",
  "Robes of Azure Downfall": "Одіяння лазурового падіння",
  "Lost Pavise of the Blue Flight": "Втрачена павеза синіх драконів",
  "Shoulderguards of Crystalline Bone": "Наплічні щитки з кристалічної кістки",
  "Troggbane, Axe of the Frostborne King": "Прокляття Трогга, сокира зимонародженого короля",
  "Warmace of Menethil": "Бойова булава Менетила",
  "Tainted Twig of Nordrassil": "Осквернена гілка Нордрассілу",
  "Valius, Gavel of the Lightbringer": "Валій, молот Світлоносного",
  "Halion, Staff of Forgotten Love": "Халіон, посох забутого кохання",
  "Stormfury, Black Blade of the Betrayer": "Лють Шторму, чорний клинок Зрадника",
  "Pugius, Fist of Defiance": "Пугіус, бойова рукавиця непокори",
  "Windrunner's Heartseeker": "Пронизувач сердець Вітрокрилих",
  "Tel'thas, Dagger of the Blood King": "Тель'тас, кинджал Кривавого короля",
  "Vanquisher's Mark of Sanctification": "Знак освячення підкорювача",
  "Protector's Mark of Sanctification": "Знак освячення захисника",
  "Conqueror's Mark of Sanctification": "Знак освячення завойовника",
  "Baltharus' Gift": "Дар Балтара",
  "Zarithrian's Offering": "Підношення Зарітріана",
  "Scion's Treads": "Ботфорти нащадка",
  "Bracers of the Heir": "Наручі спадкоємця",
  "Twilight Scale Shoulders": "Наплічники із сутінкової луски",
  "Gloaming Sark": "Нижня сорочка сутінків",
  "Abduction's Cover": "Покривало викрадення",
  "Saviana's Tribute": "Підношення Сав'яни",
  "Changeling Gloves": "Рукавиці мінливості",
  "Misbegotten Belt": "Неправедний пояс",
  "Boots of Divided Being": "Чоботи роздвоєного буття",
  "Surrogate Belt": "Сурогатний пояс",
  "Apocalypse's Advance": "Наближення Апокаліпсису",
  "Umbrage Armbands": "Поручі повної тіні",
  "Returning Footfalls": "Кроки, що повертаються",
  "Treads of Impending Resurrection": "Ботфорти невідворотного воскресіння",
  "Penumbra Pendant": "Підвіска напівтіні",
  "Signet of Twilight": "Печатка Сутінкового Молота",
  "Phaseshifter's Bracers": "Наручі астрального втікача",
  "Bracers of Fiery Night": "Наручі полум'яної ночі",
  "Foreshadow Steps": "Кроки передвістя",
  "Split Shape Belt": "Роздвоєний пояс",
  "Cloak of Burning Dusk": "Плащ палаючого присмерку",
  "Ring of Phased Regeneration": "Перстень поступової регенерації",
  "Sharpened Twilight Scale": "Загострена сутінкова луска",
  "Petrified Twilight Scale": "Скам'яніла сутінкова луска",
  "Charred Twilight Scale": "Обвуглена сутінкова луска",
  "Glowing Twilight Scale": "Світна сутінкова луска"
};

const CLASS_NAMES_UK = {
  "Death Knight": "Лицар смерті",
  "Druid": "Друїд",
  "Hunter": "Мисливець",
  "Mage": "Маг",
  "Paladin": "Паладин",
  "Priest": "Жрець",
  "Rogue": "Розбійник",
  "Shaman": "Шаман",
  "Warlock": "Чорнокнижник",
  "Warrior": "Воїн"
};

const SPEC_NAMES_UK = {
  "Blood": "Кров",
  "Frost": "Лід",
  "Unholy": "Нечестивість",
  "Balance": "Баланс",
  "Feral Combat": "Сила звіра",
  "Restoration": "Зцілення",
  "Beast Mastery": "Повелитель звірів",
  "Marksmanship": "Стрільба",
  "Survival": "Виживання",
  "Arcane": "Таємна магія",
  "Fire": "Вогонь",
  "Holy": "Світло",
  "Protection": "Захист",
  "Retribution": "Відплата",
  "Discipline": "Покора",
  "Shadow": "Тьма",
  "Assassination": "Вбивство",
  "Combat": "Бій",
  "Subtlety": "Потаємність",
  "Elemental": "Стихії",
  "Enhancement": "Вдосконалення",
  "Affliction": "Чаклунство",
  "Demonology": "Демонологія",
  "Destruction": "Руйнування",
  "Arms": "Зброя",
  "Fury": "Лють"
};

// Посилення з "Черги на посилення". Їх назви офіцери задають у налаштуваннях
// українською, тож словник у зворотний бік: українська назва (нижній
// регістр) → англійська. Посилення, якого тут немає, показується як є.
const BUFF_TYPE_NAMES_EN = {
  "істерія": "Hysteria",
  "надання сил": "Power Infusion"
};

const INSTANCE_LABELS_EN = {
  ICC: "Icecrown Citadel",
  RS: "Ruby Sanctum",
  NAXX: "Naxxramas",
  OS: "The Obsidian Sanctum",
  EOE: "The Eye of Eternity",
  VOA: "Vault of Archavon",
  ULD: "Ulduar",
  TOC: "Trial of the Crusader",
  ONY: "Onyxia's Lair",
  // Гільдійська подія, а не назва з гри - однаково в обох мовах.
  XMAS: "Різдвяна Лудоманія"
};
const DIFFICULTY_LABELS_EN = { "10N": "10 Normal", "10H": "10 Heroic", "25N": "25 Normal", "25H": "25 Heroic" };

function getNameLanguage() {
  return localStorage.getItem("nameLanguage") || "uk";
}

function setNameLanguage(lang) {
  localStorage.setItem("nameLanguage", lang);
}

function translateBoss(name) {
  return getNameLanguage() === "uk" ? (BOSS_NAMES_UK[name] || name) : name;
}

const BOSS_ABBR = {
  "Lord Marrowgar": { uk: "ЛОР", en: "LOR" },
  "Lady Deathwhisper": { uk: "ЛЕД", en: "LAD" },
  "Gunship Battle": { uk: "ПОВ", en: "GUN" },
  "Deathbringer Saurfang": { uk: "САУ", en: "DEA" },
  "Festergut": { uk: "ТУХ", en: "FES" },
  "Rotface": { uk: "ГНИ", en: "ROT" },
  "Professor Putricide": { uk: "ПРО", en: "PRO" },
  "Blood Prince Council": { uk: "РАД", en: "BPC" },
  "Blood-Queen Lana'thel": { uk: "КРИ", en: "BQL" },
  "Valithria Dreamwalker": { uk: "ВАЛ", en: "VAL" },
  "Sindragosa": { uk: "СИН", en: "SIN" },
  "The Lich King": { uk: "КОР", en: "TLK" },
  "Halion": { uk: "ХАЛ", en: "HAL" }
};

function bossAbbr(name) {
  const entry = BOSS_ABBR[name];
  if (entry) return entry[getNameLanguage()] || entry.en;
  return (translateBoss(name) || name).slice(0, 3).toUpperCase();
}

function translateBuffType(label) {
  if (getNameLanguage() === "uk") return label;
  return BUFF_TYPE_NAMES_EN[String(label).trim().toLocaleLowerCase("uk")] || label;
}

function translateItem(name) {
  return getNameLanguage() === "uk" ? (ITEM_NAMES_UK[name] || name) : name;
}

function translateClass(name) {
  return getNameLanguage() === "uk" ? (CLASS_NAMES_UK[name] || name) : name;
}

function translateSpec(name) {
  return getNameLanguage() === "uk" ? (SPEC_NAMES_UK[name] || name) : name;
}

// Перекладає рядок "Клас — Спек" (формат specKey() у guild-ranking.js/
// analytics.js/personal-analytics.js) для відображення — сам ключ для
// зіставлення з даними/URL-параметрами лишається англійським.
function translateSpecKey(key) {
  const sep = " — ";
  const idx = key.indexOf(sep);
  if (idx === -1) return key;
  return `${translateClass(key.slice(0, idx))}${sep}${translateSpec(key.slice(idx + sep.length))}`;
}

// instanceLabelsUk/difficultyLabelsUk — існуючі INSTANCE_LABELS/DIFFICULTY_LABELS
// з raid-manager-shared.js (уже українські за замовчуванням).
function translateInstance(code, instanceLabelsUk) {
  return getNameLanguage() === "uk" ? (instanceLabelsUk[code] || code) : (INSTANCE_LABELS_EN[code] || code);
}

function translateDifficulty(code, difficultyLabelsUk) {
  return getNameLanguage() === "uk" ? (difficultyLabelsUk[code] || code) : (DIFFICULTY_LABELS_EN[code] || code);
}
