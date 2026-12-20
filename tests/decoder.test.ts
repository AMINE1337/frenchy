import { describe, expect, it } from "vitest";
import {
  DECODER_EXCEPTIONS,
  DECODER_PRACTICE_WORDS,
  decodePhrase,
  decodeWord,
} from "../lib/decoder";

/**
 * Accuracy suite: curated expected IPA (standard metropolitan French,
 * [œ̃] for un/um, [ɑ] only for â). Chunk/syllable/IPA concatenation
 * invariants are asserted for every word, plus every exception and
 * every practice word.
 */
const EXPECTED: [string, string][] = [
  // eau / au / ou / oi / oin / ui
  ["bateau", "bato"], ["cadeau", "kado"], ["nouveau", "nuvo"], ["beaucoup", "boku"],
  ["château", "ʃɑto"], ["gâteau", "ɡɑto"], ["aussi", "osi"], ["chaud", "ʃo"],
  ["faux", "fo"], ["sauf", "sof"], ["voiture", "vwatyʁ"], ["oiseau", "wazo"],
  ["mois", "mwa"], ["fois", "fwa"], ["bois", "bwa"], ["noir", "nwaʁ"],
  ["soir", "swaʁ"], ["voir", "vwaʁ"], ["pouvoir", "puvwaʁ"], ["devoir", "dəvwaʁ"],
  ["coin", "kwɛ̃"], ["loin", "lwɛ̃"], ["point", "pwɛ̃"], ["moins", "mwɛ̃"],
  ["joindre", "ʒwɛ̃dʁ"], ["nuit", "nɥi"], ["fruit", "fʁɥi"], ["huile", "ɥil"],
  ["cuire", "kɥiʁ"], ["suivre", "sɥivʁ"], ["suis", "sɥi"], ["depuis", "dəpɥi"],
  ["juin", "ʒɥɛ̃"], ["oui", "wi"], ["jouer", "ʒwe"], ["louer", "lwe"],
  // ai / ei / eu / œu
  ["maison", "mɛzɔ̃"], ["lait", "lɛ"], ["mais", "mɛ"], ["français", "fʁɑ̃sɛ"],
  ["neige", "nɛʒ"], ["seize", "sɛz"], ["bleu", "blø"], ["feu", "fø"],
  ["jeu", "ʒø"], ["peu", "pø"], ["deux", "dø"], ["fleur", "flœʁ"],
  ["peur", "pœʁ"], ["seul", "sœl"], ["jeune", "ʒœn"], ["peuple", "pœpl"],
  ["meuble", "mœbl"], ["jeudi", "ʒødi"], ["heureux", "øʁø"], ["europe", "øʁɔp"],
  ["sœur", "sœʁ"], ["cœur", "kœʁ"], ["vœu", "vø"], ["nœud", "nø"],
  ["œuvre", "œvʁ"], ["manœuvre", "manœvʁ"], ["sérieux", "seʁjø"],
  ["précieux", "pʁesjø"], ["délicieux", "delisjø"],
  // ill / ail / eil / aille / eille / euille / ouille
  ["fille", "fij"], ["famille", "famij"], ["vanille", "vanij"],
  ["gentille", "ʒɑ̃tij"], ["coquille", "kɔkij"], ["lentille", "lɑ̃tij"],
  ["briller", "bʁije"], ["habiller", "abije"], ["papillon", "papijɔ̃"],
  ["travail", "tʁavaj"], ["détail", "detaj"], ["portail", "pɔʁtaj"],
  ["soleil", "sɔlɛj"], ["conseil", "kɔ̃sɛj"], ["appareil", "apaʁɛj"],
  ["sommeil", "sɔmɛj"], ["réveil", "ʁevɛj"], ["pareil", "paʁɛj"],
  ["bataille", "bataj"], ["taille", "taj"], ["médaille", "medaj"],
  ["bouteille", "butɛj"], ["oreille", "ɔʁɛj"], ["abeille", "abɛj"],
  ["veille", "vɛj"], ["feuille", "fœj"], ["seuil", "sœj"],
  ["grenouille", "ɡʁənuj"], ["citrouille", "sitʁuj"], ["fenouil", "fənuj"],
  ["travailler", "tʁavaje"], ["conseiller", "kɔ̃seje"], ["veiller", "veje"],
  // gn / ch / ph / th / qu / gu / sc
  ["montagne", "mɔ̃taɲ"], ["champagne", "ʃɑ̃paɲ"], ["campagne", "kɑ̃paɲ"],
  ["gagner", "ɡaɲe"], ["poignée", "pwaɲe"], ["signature", "siɲatyʁ"],
  ["accompagner", "akɔ̃paɲe"], ["chat", "ʃa"], ["chien", "ʃjɛ̃"],
  ["photo", "fɔto"], ["pharmacie", "faʁmasi"], ["téléphone", "telefɔn"],
  ["théâtre", "teɑtʁ"], ["rhume", "ʁym"], ["quand", "kɑ̃"], ["qui", "ki"],
  ["quoi", "kwa"], ["qualité", "kalite"], ["guerre", "ɡɛʁ"],
  ["guitare", "ɡitaʁ"], ["guide", "ɡid"], ["science", "sjɑ̃s"],
  ["scène", "sɛn"], ["scandale", "skɑ̃dal"], ["schéma", "ʃema"],
  // c / g hard-soft, s -> [z], ss
  ["cinéma", "sinema"], ["centre", "sɑ̃tʁ"], ["citron", "sitʁɔ̃"],
  ["café", "kafe"], ["cadeau", "kado"], ["accident", "aksidɑ̃"],
  ["succès", "syksɛ"], ["accès", "aksɛ"], ["accord", "akɔʁ"],
  ["général", "ʒeneʁal"], ["geste", "ʒɛst"], ["genre", "ʒɑ̃ʁ"],
  ["gare", "ɡaʁ"], ["gâteau", "ɡɑto"], ["mangeable", "mɑ̃ʒabl"],
  ["pigeon", "piʒɔ̃"], ["bourgeon", "buʒɔ̃"], ["rose", "ʁoz"],
  ["chose", "ʃoz"], ["poser", "poze"], ["musique", "myzik"],
  ["visiter", "vizite"], ["désir", "deziʁ"], ["plaisir", "plɛziʁ"],
  ["saison", "sɛzɔ̃"], ["raison", "ʁɛzɔ̃"], ["poison", "pwazɔ̃"],
  ["voisin", "vwazɛ̃"], ["cuisine", "kɥizin"], ["magasin", "maɡazɛ̃"],
  ["cousin", "kuzɛ̃"], ["poisson", "pwasɔ̃"], ["boisson", "bwasɔ̃"],
  ["passer", "pase"], ["casser", "kase"], ["laisser", "lese"],
  ["penser", "pɑ̃se"], ["danser", "dɑ̃se"], ["ensemble", "ɑ̃sɑ̃bl"],
  // nasals + denasalization
  ["enfant", "ɑ̃fɑ̃"], ["restaurant", "ʁɛstɔʁɑ̃"], ["étudiant", "etydjɑ̃"],
  ["important", "ɛ̃pɔʁtɑ̃"], ["intéressant", "ɛ̃teʁesɑ̃"], ["amusant", "amyzɑ̃"],
  ["chambre", "ʃɑ̃bʁ"], ["membre", "mɑ̃bʁ"], ["tomber", "tɔ̃be"],
  ["nombre", "nɔ̃bʁ"], ["ombre", "ɔ̃bʁ"], ["remplir", "ʁɑ̃pliʁ"],
  ["sembler", "sɑ̃ble"], ["novembre", "nɔvɑ̃bʁ"], ["décembre", "desɑ̃bʁ"],
  ["septembre", "sɛptɑ̃bʁ"], ["bon", "bɔ̃"], ["nom", "nɔ̃"],
  ["bonjour", "bɔ̃ʒuʁ"], ["montrer", "mɔ̃tʁe"], ["pain", "pɛ̃"],
  ["main", "mɛ̃"], ["demain", "dəmɛ̃"], ["plein", "plɛ̃"],
  ["peinture", "pɛ̃tyʁ"], ["ceinture", "sɛ̃tyʁ"], ["vin", "vɛ̃"],
  ["matin", "matɛ̃"], ["impossible", "ɛ̃pɔsibl"], ["brun", "bʁœ̃"],
  ["lundi", "lœ̃di"], ["parfum", "paʁfœ̃"], ["syndicat", "sɛ̃dika"],
  ["symbole", "sɛ̃bɔl"], ["synthèse", "sɛ̃tɛz"], ["bien", "bjɛ̃"],
  ["vient", "vjɛ̃"], ["tient", "tjɛ̃"], ["ancien", "ɑ̃sjɛ̃"],
  ["musicien", "myzisjɛ̃"], ["parisien", "paʁizjɛ̃"], ["italien", "italjɛ̃"],
  ["bonne", "bɔn"], ["année", "ane"], ["ennemi", "ɛnmi"], ["pomme", "pɔm"],
  ["semaine", "səmɛn"], ["plaine", "plɛn"], ["fine", "fin"], ["lune", "lyn"],
  ["brune", "bʁyn"], ["une", "yn"], ["ami", "ami"], ["amour", "amuʁ"],
  ["image", "imaʒ"], ["imaginer", "imaʒine"], ["immédiat", "imedja"],
  ["immobile", "imɔbil"], ["immense", "imɑ̃s"], ["anniversaire", "anivɛʁsɛʁ"],
  ["donner", "dɔne"], ["bonnet", "bɔnɛ"], ["américaine", "ameʁikɛn"],
  ["fontaine", "fɔ̃tɛn"], ["graine", "ɡʁɛn"], ["laine", "lɛn"],
  ["veine", "vɛn"], ["reine", "ʁɛn"], ["peine", "pɛn"],
  // -tion / ti+vowel
  ["nation", "nasjɔ̃"], ["patient", "pasjɑ̃"], ["démocratie", "demɔkʁasi"],
  ["patience", "pasjɑ̃s"], ["initial", "inisjal"], ["attention", "atɑ̃sjɔ̃"],
  ["situation", "sityasjɔ̃"], ["information", "ɛ̃fɔʁmasjɔ̃"],
  ["éducation", "edykasjɔ̃"], ["conversation", "kɔ̃vɛʁsasjɔ̃"],
  ["question", "kɛstjɔ̃"], ["gestion", "ʒɛstjɔ̃"], ["partie", "paʁti"],
  ["sortie", "sɔʁti"], ["garantie", "ɡaʁɑ̃ti"], ["amitié", "amitje"],
  ["métier", "metje"], ["pitié", "pitje"], ["moitié", "mwatje"],
  ["minutieux", "minysjø"], ["ambitieux", "ɑ̃bisjø"], ["diplomatie", "diplɔmasi"],
  // -ent: verb silent vs noun/adverb [ɑ̃]
  ["parlent", "paʁl"], ["mangent", "mɑ̃ʒ"], ["aiment", "ɛm"],
  ["travaillent", "tʁavaj"], ["regardent", "ʁəɡaʁd"], ["écoutent", "ekut"],
  ["jouent", "ʒu"], ["chantent", "ʃɑ̃t"], ["dansent", "dɑ̃s"],
  ["arrivent", "aʁiv"], ["habitent", "abit"], ["pensent", "pɑ̃s"],
  ["trouvent", "tʁuv"], ["demandent", "dəmɑ̃d"], ["cherchent", "ʃɛʁʃ"],
  ["commencent", "kɔmɑ̃s"], ["finissent", "finis"], ["choisissent", "ʃwazis"],
  ["dorment", "dɔʁm"], ["partent", "paʁt"], ["sortent", "sɔʁt"],
  ["viennent", "vjɛn"], ["prennent", "pʁɛn"], ["disent", "diz"],
  ["peuvent", "pœv"], ["veulent", "vœl"], ["savent", "sav"],
  ["voient", "vwa"], ["croient", "kʁwa"], ["doivent", "dwav"],
  ["reçoivent", "ʁəswav"], ["ouvrent", "uvʁ"], ["écrivent", "ekʁiv"],
  ["mettent", "mɛt"], ["appellent", "apɛl"], ["jettent", "ʒɛt"],
  ["achètent", "aʃɛt"], ["préfèrent", "pʁefeʁ"], ["espèrent", "ɛspeʁ"],
  ["lèvent", "lɛv"], ["mènent", "mɛn"], ["parlaient", "paʁlɛ"],
  ["finissaient", "finisɛ"], ["présent", "pʁezɑ̃"], ["absent", "apsɑ̃"],
  ["urgent", "yʁʒɑ̃"], ["client", "klijɑ̃"], ["différent", "difeʁɑ̃"],
  ["excellent", "ɛkselɑ̃"], ["fréquent", "fʁekɑ̃"], ["récent", "ʁesɑ̃"],
  ["accident", "aksidɑ̃"], ["gouvernement", "ɡuvɛʁnəmɑ̃"],
  ["appartement", "apaʁtəmɑ̃"], ["document", "dɔkymɑ̃"],
  ["instrument", "ɛ̃stʁymɑ̃"], ["sentiment", "sɑ̃timɑ̃"],
  ["lentement", "lɑ̃tmɑ̃"], ["doucement", "dusmɑ̃"], ["vraiment", "vʁɛmɑ̃"],
  ["seulement", "sœlmɑ̃"], ["également", "eɡalmɑ̃"],
  ["normalement", "nɔʁmalmɑ̃"], ["probablement", "pʁɔbabləmɑ̃"],
  ["évidemment", "evidamɑ̃"], ["prudemment", "pʁydamɑ̃"],
  ["fréquemment", "fʁekamɑ̃"], ["patiemment", "pasjamɑ̃"],
  ["sciemment", "sjamɑ̃"], ["notamment", "nɔtamɑ̃"],
  ["constamment", "kɔ̃stamɑ̃"], ["brillamment", "bʁijamɑ̃"],
  ["souvent", "suvɑ̃"], ["comment", "kɔmɑ̃"], ["moment", "mɔmɑ̃"],
  ["vent", "vɑ̃"], ["dent", "dɑ̃"], ["argent", "aʁʒɑ̃"],
  ["parent", "paʁɑ̃"], ["cent", "sɑ̃"], ["lent", "lɑ̃"],
  ["évident", "evidɑ̃"], ["prudent", "pʁydɑ̃"], ["innocent", "inɔsɑ̃"],
  ["violent", "vjɔlɑ̃"], ["président", "pʁezidɑ̃"], ["content", "kɔ̃tɑ̃"],
  // -er / -ez / -ai / -ais / -ait endings
  ["mer", "mɛʁ"], ["hiver", "ivɛʁ"], ["fer", "fɛʁ"], ["enfer", "ɑ̃fɛʁ"],
  ["cher", "ʃɛʁ"], ["amer", "amɛʁ"], ["fier", "fjɛʁ"], ["hier", "jɛʁ"],
  ["cancer", "kɑ̃sɛʁ"], ["super", "sypɛʁ"], ["parler", "paʁle"],
  ["manger", "mɑ̃ʒe"], ["regarder", "ʁəɡaʁde"], ["écouter", "ekute"],
  ["aimer", "eme"], ["habiter", "abite"], ["penser", "pɑ̃se"],
  ["trouver", "tʁuve"], ["demander", "dəmɑ̃de"], ["chercher", "ʃɛʁʃe"],
  ["commencer", "kɔmɑ̃se"], ["premier", "pʁəmje"], ["dernier", "dɛʁnje"],
  ["cahier", "kaje"], ["papier", "papje"], ["escalier", "ɛskalje"],
  ["infirmier", "ɛ̃fiʁmje"], ["boulanger", "bulɑ̃ʒe"],
  ["étranger", "etʁɑ̃ʒe"], ["léger", "leʒe"], ["danger", "dɑ̃ʒe"],
  ["passager", "pasaʒe"], ["dîner", "dine"], ["goûter", "ɡute"],
  ["parlez", "paʁle"], ["allez", "ale"], ["venez", "vəne"],
  ["assez", "ase"], ["nez", "ne"], ["parlerai", "paʁləʁe"],
  ["français", "fʁɑ̃sɛ"], ["anglais", "ɑ̃ɡlɛ"], ["parlait", "paʁlɛ"],
  ["mangeait", "mɑ̃ʒɛ"], ["secret", "səkʁɛ"], ["poulet", "pulɛ"],
  ["complet", "kɔ̃plɛ"], ["discret", "diskʁɛ"],
  // final consonants / CaReFuL
  ["petit", "pəti"], ["grand", "ɡʁɑ̃"], ["pied", "pje"], ["nid", "ni"],
  ["froid", "fʁwa"], ["chaud", "ʃo"], ["mot", "mo"], ["trop", "tʁo"],
  ["coup", "ku"], ["long", "lɔ̃"], ["sang", "sɑ̃"], ["bourg", "buʁ"],
  ["sac", "sak"], ["lac", "lak"], ["sec", "sɛk"], ["avec", "avɛk"],
  ["public", "pyblik"], ["choc", "ʃɔk"], ["bloc", "blɔk"], ["chef", "ʃɛf"],
  ["neuf", "nœf"], ["actif", "aktif"], ["sportif", "spɔʁtif"],
  ["sel", "sɛl"], ["sol", "sɔl"], ["mal", "mal"], ["cheval", "ʃəval"],
  ["pour", "puʁ"], ["sur", "syʁ"], ["par", "paʁ"], ["car", "kaʁ"],
  ["toujours", "tuʒuʁ"], ["amour", "amuʁ"], ["retour", "ʁətuʁ"],
  ["séjour", "seʒuʁ"], ["espoir", "ɛspwaʁ"], ["miroir", "miʁwaʁ"],
  ["couloir", "kulwaʁ"], ["trottoir", "tʁɔtwaʁ"], ["sauf", "sof"],
  ["soif", "swaf"], ["chefs", "ʃɛf"], ["sacs", "sak"], ["jours", "ʒuʁ"],
  ["ports", "pɔʁ"], ["grands", "ɡʁɑ̃"], ["enfants", "ɑ̃fɑ̃"],
  ["tables", "tabl"], ["parles", "paʁl"], ["table", "tabl"],
  ["porte", "pɔʁt"], ["grande", "ɡʁɑ̃d"],
  // x variants
  ["texte", "tɛkst"], ["excuse", "ɛkskyz"], ["exprès", "ɛkspʁɛ"],
  ["expliquer", "ɛksplike"], ["extérieur", "ɛksteʁjœʁ"],
  ["exercice", "ɛɡzɛʁsis"], ["exemple", "ɛɡzɑ̃pl"], ["exister", "ɛɡziste"],
  ["exiger", "ɛɡziʒe"], ["auxiliaire", "oɡziljɛʁ"], ["paix", "pɛ"],
  ["voix", "vwa"], ["croix", "kʁwa"], ["noix", "nwa"], ["prix", "pʁi"],
  ["riz", "ʁi"], ["souris", "suʁi"], ["tapis", "tapi"],
  // e: [ə] / [ɛ] / [e] / mute; o: [o] / [ɔ]
  ["semaine", "səmɛn"], ["demain", "dəmɛ̃"], ["repas", "ʁəpa"],
  ["regard", "ʁəɡaʁ"], ["lever", "ləve"], ["venir", "vəniʁ"],
  ["fenêtre", "fənɛtʁ"], ["chemise", "ʃəmiz"], ["brebis", "bʁəbi"],
  ["devant", "dəvɑ̃"], ["devoir", "dəvwaʁ"], ["recevoir", "ʁəsəvwaʁ"],
  ["jeter", "ʒəte"], ["mener", "məne"], ["peser", "pəze"],
  ["semer", "səme"], ["tenir", "təniʁ"], ["devenir", "dəvəniʁ"],
  ["degré", "dəɡʁe"], ["regret", "ʁəɡʁɛ"], ["merci", "mɛʁsi"],
  ["belle", "bɛl"], ["terre", "tɛʁ"], ["lettre", "lɛtʁ"],
  ["espace", "ɛspas"], ["rester", "ʁɛste"], ["herbe", "ɛʁb"],
  ["perdre", "pɛʁdʁ"], ["derrière", "dɛʁjɛʁ"], ["dernier", "dɛʁnje"],
  ["presse", "pʁɛs"], ["adresse", "adʁɛs"], ["vitesse", "vitɛs"],
  ["jeunesse", "ʒœnɛs"], ["dessin", "desɛ̃"], ["descendre", "desɑ̃dʁ"],
  ["essentiel", "esɑ̃sjɛl"], ["effort", "efɔʁ"], ["effacer", "efase"],
  ["effet", "efɛ"], ["école", "ekɔl"], ["hôtel", "otɛl"],
  ["hôpital", "opital"], ["forêt", "fɔʁɛ"], ["fête", "fɛt"],
  ["tête", "tɛt"], ["côté", "kote"], ["rôle", "ʁol"], ["drôle", "dʁol"],
  ["contrôle", "kɔ̃tʁol"], ["île", "il"], ["sûr", "syʁ"], ["mûr", "myʁ"],
  ["pomme", "pɔm"], ["homme", "ɔm"], ["nord", "nɔʁ"], ["fort", "fɔʁ"],
  ["orange", "ɔʁɑ̃ʒ"], ["fromage", "fʁɔmaʒ"], ["tomate", "tɔmat"],
  ["avocat", "avɔka"], ["chocolat", "ʃɔkɔla"], ["moto", "mɔto"],
  ["piano", "pjano"], ["radio", "ʁadjo"], ["vidéo", "video"],
  ["vélo", "velo"], ["repos", "ʁəpo"], ["gros", "ɡʁo"], ["dos", "do"],
  ["grosse", "ɡʁos"], ["bosse", "bɔs"], ["rose", "ʁoz"],
  // i / u / y glides, ay-oy-uy, -ière
  ["avion", "avjɔ̃"], ["lion", "ljɔ̃"], ["pied", "pje"],
  ["client", "klijɑ̃"], ["oublier", "ublije"], ["plier", "plije"],
  ["crier", "kʁije"], ["trier", "tʁije"], ["prier", "pʁije"],
  ["lier", "lje"], ["nier", "nje"], ["étudier", "etydje"],
  ["copier", "kɔpje"], ["associer", "asɔsje"], ["lumière", "lymjɛʁ"],
  ["rivière", "ʁivjɛʁ"], ["manière", "manjɛʁ"], ["prière", "pʁijɛʁ"],
  ["carrière", "kaʁjɛʁ"], ["première", "pʁəmjɛʁ"],
  ["dernière", "dɛʁnjɛʁ"], ["étrangère", "etʁɑ̃ʒɛʁ"],
  ["tuer", "tɥe"], ["situer", "sitɥe"], ["continuer", "kɔ̃tinɥe"],
  ["saluer", "salɥe"], ["évaluer", "evalɥe"], ["rue", "ʁy"],
  ["vue", "vy"], ["venue", "vəny"], ["stylo", "stilo"],
  ["rythme", "ʁitm"], ["yaourt", "jauʁt"], ["yoga", "joɡa"],
  ["moyen", "mwajɛ̃"], ["voyage", "vwajaʒ"], ["nettoyer", "nɛtwaje"],
  ["employer", "ɑ̃plwaje"], ["envoyer", "ɑ̃vwaje"], ["essuyer", "esɥije"],
  ["crayon", "kʁɛjɔ̃"], ["rayon", "ʁɛjɔ̃"], ["citoyen", "sitwajɛ̃"],
  ["lycéen", "liseɛ̃"], ["européen", "øʁɔpeɛ̃"], ["conscience", "kɔ̃sjɑ̃s"],
  ["expérience", "ɛkspeʁjɑ̃s"], ["existence", "ɛɡzistɑ̃s"],
  ["assistance", "asistɑ̃s"], ["résistance", "ʁezistɑ̃s"],
  ["distance", "distɑ̃s"], ["importance", "ɛ̃pɔʁtɑ̃s"],
  ["naissance", "nɛsɑ̃s"], ["connaissance", "kɔnɛsɑ̃s"],
  ["puissance", "pɥisɑ̃s"], ["souffrance", "sufʁɑ̃s"],
  ["espérance", "ɛspeʁɑ̃s"], ["ignorance", "iɲɔʁɑ̃s"],
  ["tolérance", "tɔleʁɑ̃s"], ["différence", "difeʁɑ̃s"],
  ["préférence", "pʁefeʁɑ̃s"], ["référence", "ʁefeʁɑ̃s"],
  ["conférence", "kɔ̃feʁɑ̃s"], ["défense", "defɑ̃s"],
  ["réponse", "ʁepɔ̃s"], ["annonce", "anɔ̃s"], ["avance", "avɑ̃s"],
  ["présence", "pʁezɑ̃s"], ["absence", "apsɑ̃s"], ["urgence", "yʁʒɑ̃s"],
  // h muet / aspiré (word alone: h silent either way)
  ["héros", "eʁo"], ["haricot", "aʁiko"], ["honte", "ɔ̃t"],
  ["hasard", "azaʁ"], ["haut", "o"], ["hache", "aʃ"], ["haine", "ɛn"],
  ["histoire", "istwaʁ"], ["homme", "ɔm"], ["heure", "œʁ"],
  // exceptions (dictionary)
  ["femme", "fam"], ["monsieur", "məsjø"], ["messieurs", "mesjø"],
  ["mademoiselle", "madmwazɛl"], ["oignon", "ɔɲɔ̃"], ["œil", "œj"],
  ["yeux", "jø"], ["œufs", "ø"], ["bœufs", "bø"], ["août", "u"],
  ["ville", "vil"], ["mille", "mil"], ["tranquille", "tʁɑ̃kil"],
  ["village", "vilaʒ"], ["million", "miljɔ̃"], ["milliard", "miljaʁ"],
  ["fils", "fis"], ["gaz", "ɡaz"], ["bus", "bys"], ["ours", "uʁs"],
  ["os", "ɔs"], ["mars", "maʁs"], ["sens", "sɑ̃s"], ["porc", "pɔʁ"],
  ["tabac", "taba"], ["estomac", "ɛstɔma"], ["caoutchouc", "kautʃu"],
  ["cerf", "sɛʁ"], ["nerf", "nɛʁ"], ["clef", "kle"], ["outil", "uti"],
  ["gentil", "ʒɑ̃ti"], ["fusil", "fyzi"], ["sourcil", "suʁsi"],
  ["persil", "pɛʁsi"], ["avril", "avʁi"], ["second", "səɡɔ̃"],
  ["examen", "ɛɡzamɛ̃"], ["chaos", "kao"], ["chorale", "kɔʁal"],
  ["orchestre", "ɔʁkɛstʁ"], ["technique", "tɛknik"], ["écho", "eko"],
  ["chœur", "kœʁ"], ["chrétien", "kʁetjɛ̃"], ["aspect", "aspɛ"],
  ["respect", "ʁɛspɛ"], ["automne", "otɔn"], ["condamner", "kɔ̃dane"],
  ["baptême", "batɛm"], ["compte", "kɔ̃t"], ["doigt", "dwa"],
  ["sept", "sɛt"], ["huit", "ɥit"], ["six", "sis"], ["dix", "dis"],
  ["vingt", "vɛ̃"], ["deuxième", "døzjɛm"], ["sixième", "sizjɛm"],
  ["dixième", "dizjɛm"], ["soixante", "swasɑ̃t"], ["solennel", "sɔlanɛl"],
  ["emmener", "ɑ̃mne"], ["ennui", "ɑ̃nɥi"], ["ennuyeux", "ɑ̃nɥijø"],
  ["agenda", "aʒɛ̃da"], ["bonheur", "bɔnœʁ"], ["dessus", "dəsy"],
  ["dessous", "dəsu"], ["samedi", "samdi"], ["médecin", "medsɛ̃"],
  ["acheter", "aʃte"], ["appeler", "aple"], ["aiguille", "eɡɥij"],
  ["aigu", "eɡy"], ["ambiguïté", "ɑ̃biɡɥite"],
  ["linguistique", "lɛ̃ɡɥistik"], ["pays", "pei"], ["paysage", "peizaʒ"],
  ["payer", "peje"], ["essayer", "eseje"], ["balayer", "baleje"],
  ["aboyer", "abwaje"], ["appuyer", "apɥije"], ["maïs", "mais"],
  ["naïf", "naif"], ["haïr", "aiʁ"], ["noël", "nɔɛl"], ["canoë", "kanoe"],
  ["coïncidence", "kɔɛ̃sidɑ̃s"], ["héroïne", "eʁɔin"],
  ["cuiller", "kɥijɛʁ"], ["cuillère", "kɥijɛʁ"], ["juillet", "ʒɥijɛ"],
  ["balai", "balɛ"], ["délai", "delɛ"], ["essai", "esɛ"], ["quai", "kɛ"],
  ["mai", "mɛ"], ["vrai", "vʁɛ"], ["gai", "ɡe"], ["blanc", "blɑ̃"],
  ["franc", "fʁɑ̃"], ["tronc", "tʁɔ̃"], ["donc", "dɔ̃k"],
  ["plomb", "plɔ̃"], ["temps", "tɑ̃"], ["corps", "kɔʁ"],
  ["poids", "pwa"], ["sculpture", "skyltyʁ"], ["prompt", "pʁɔ̃"],
  ["exempt", "ɛɡzɑ̃"], ["exact", "ɛɡza"], ["instinct", "ɛ̃stɛ̃"],
  ["distinct", "distɛ̃"], ["album", "albɔm"], ["maximum", "maksimɔm"],
  ["cap", "kap"], ["sud", "syd"], ["net", "nɛt"], ["brut", "bʁyt"],
  ["ouest", "wɛst"], ["index", "ɛ̃dɛks"], ["thorax", "tɔʁaks"],
  ["sphinx", "sfɛ̃ks"], ["lynx", "lɛ̃ks"], ["bruxelles", "bʁysɛl"],
  ["diagnostic", "djaɡnɔstik"], ["stagnant", "staɡnɑ̃"],
  ["suggérer", "syɡʒeʁe"], ["transit", "tʁɑ̃zit"], ["saoul", "su"],
  ["weekend", "wikɛnd"], ["football", "futbol"], ["basket", "baskɛt"],
  ["tennis", "tenis"], ["sandwich", "sɑ̃dwitʃ"],
  ["hamburger", "ɑ̃buʁɡœʁ"], ["pizza", "pidza"],
  ["spaghetti", "spaɡeti"], ["parking", "paʁkiŋ"], ["shopping", "ʃɔpiŋ"],
  ["jogging", "dʒɔɡiŋ"], ["camping", "kɑ̃piŋ"], ["meeting", "mitiŋ"],
  ["leader", "lidœʁ"], ["steak", "stɛk"], ["toast", "tost"],
  ["club", "klœb"], ["pub", "pœb"], ["jazz", "dʒaz"], ["rock", "ʁɔk"],
  ["show", "ʃo"], ["clown", "klun"], ["cowboy", "kobɔj"],
  ["jean", "dʒin"], ["short", "ʃɔʁt"], ["sweat", "swɛt"],
  ["brunch", "bʁœntʃ"], ["coach", "kotʃ"], ["match", "matʃ"],
  ["les", "le"], ["des", "de"], ["mes", "me"], ["ces", "se"],
  ["le", "lə"], ["de", "də"], ["ce", "sə"], ["je", "ʒə"], ["que", "kə"],
  ["chez", "ʃe"], ["et", "e"], ["es", "ɛ"], ["est", "ɛ"],
  ["plus", "plys"], ["tous", "tus"], ["onze", "ɔ̃z"],
  ["aujourd'hui", "oʒuʁdɥi"],
  ["plaît", "plɛ"], ["connaître", "kɔnɛtʁ"], ["maître", "mɛtʁ"],
  ["chaîne", "ʃɛn"], ["longtemps", "lɔ̃tɑ̃"], ["bientôt", "bjɛ̃to"],
  ["néanmoins", "neɑ̃mwɛ̃"], ["bâtiment", "bɑtimɑ̃"],
  ["attendent", "atɑ̃d"], ["crient", "kʁijɑ̃"], ["prient", "pʁijɑ̃"],
  ["forment", "fɔʁm"], ["million", "miljɔ̃"],
];

function assertInvariants(word: string) {
  const d = decodeWord(word);
  expect(d.chunks.map((c) => c.text).join(""), `${word}: chunk text`).toBe(d.word);
  expect(d.chunks.map((c) => c.ipa).join(""), `${word}: chunk ipa`).toBe(d.ipa);
  expect(d.syllables.join(""), `${word}: syllables`).toBe(d.word);
  for (const chunk of d.chunks) {
    expect(chunk.silent, `${word}:${chunk.text} silent flag`).toBe(chunk.ipa === "");
    expect(chunk.rule.darija.trim(), `${word}:${chunk.text} darija`).toBeTruthy();
    expect(chunk.rule.english.trim(), `${word}:${chunk.text} english`).toBeTruthy();
    expect(chunk.rule.francais.trim(), `${word}:${chunk.text} francais`).toBeTruthy();
  }
  expect(d.respelling.trim(), `${word}: respelling`).toBeTruthy();
  return d;
}

describe("decoder accuracy suite", () => {
  it(`decodes ${EXPECTED.length} curated words with expected IPA (>=200)`, () => {
    expect(EXPECTED.length).toBeGreaterThanOrEqual(200);
    const failures: string[] = [];
    for (const [word, ipa] of EXPECTED) {
      const d = decodeWord(word);
      if (d.ipa !== ipa) failures.push(`${word}: got [${d.ipa}] expected [${ipa}]`);
    }
    expect(failures).toEqual([]);
  });

  it("chunk text / chunk IPA / syllables concatenate for every suite word", () => {
    for (const [word] of EXPECTED) assertInvariants(word);
  });

  it("normalizes case, apostrophes and hyphens (documented contract)", () => {
    expect(decodeWord("Beaucoup").word).toBe("beaucoup");
    expect(decodeWord("aujourd'hui").word).toBe("aujourdhui");
    expect(decodeWord("week-end").word).toBe("weekend");
    expect(decodeWord("rendez-vous").ipa).toBe("ʁɑ̃devu");
    assertInvariants("peut-être");
    expect(decodeWord("peut-être").ipa).toBe("pøtɛtʁ");
  });

  it("respelling and syllables read naturally", () => {
    expect(decodeWord("beaucoup").respelling).toBe("bo-kou");
    expect(decodeWord("beaucoup").syllables).toEqual(["beau", "coup"]);
    expect(decodeWord("grenouille").respelling).toBe("gre-nouy");
    expect(decodeWord("grenouille").syllables).toEqual(["gre", "nouille"]);
    expect(decodeWord("bateau").syllables).toEqual(["ba", "teau"]);
    expect(decodeWord("travail").syllables).toEqual(["tra", "vail"]);
    expect(decodeWord("maison").syllables).toEqual(["mai", "son"]);
    expect(decodeWord("maison").respelling).toBe("mè-zon~");
    expect(decodeWord("année").syllables).toEqual(["an", "née"]);
    expect(decodeWord("poisson").syllables).toEqual(["pois", "son"]);
    expect(decodeWord("école").syllables).toEqual(["é", "cole"]);
    expect(decodeWord("fromage").syllables).toEqual(["fro", "mage"]);
    expect(decodeWord("important").syllables).toEqual(["im", "por", "tant"]);
    expect(decodeWord("enfant").syllables).toEqual(["en", "fant"]);
    expect(decodeWord("bonjour").syllables).toEqual(["bon", "jour"]);
    expect(decodeWord("nation").syllables).toEqual(["na", "tion"]);
    expect(decodeWord("avion").syllables).toEqual(["a", "vion"]);
    expect(decodeWord("femme").respelling).toBe("fam");
  });

  it("flags silent and nasal chunks", () => {
    const beaucoup = decodeWord("beaucoup");
    expect(beaucoup.chunks.at(-1)).toMatchObject({ text: "p", ipa: "", silent: true });
    const enfant = decodeWord("enfant");
    expect(enfant.chunks.filter((c) => c.nasal).map((c) => c.text)).toEqual(["en", "an"]);
    const bonne = decodeWord("bonne");
    expect(bonne.chunks.some((c) => c.nasal)).toBe(false);
  });
});

describe("decoder exceptions", () => {
  it("has at least 150 exceptions, all internally consistent", () => {
    const entries = Object.entries(DECODER_EXCEPTIONS);
    expect(entries.length).toBeGreaterThanOrEqual(150);
    for (const [word, ex] of entries) {
      expect(ex.chunks.map(([t]) => t).join(""), `${word}: chunks`).toBe(word);
      expect(ex.chunks.map(([, i]) => i).join(""), `${word}: ipa`).toBe(ex.ipa);
      expect(ex.syllables.join(""), `${word}: syllables`).toBe(word);
      expect(ex.note.darija.trim(), word).toBeTruthy();
      expect(ex.note.english.trim(), word).toBeTruthy();
      expect(ex.note.francais.trim(), word).toBeTruthy();
      const d = assertInvariants(word);
      expect(d.ipa, word).toBe(ex.ipa);
      expect(["exception", "ambiguous"], `${word}: confidence`).toContain(d.confidence);
      expect(d.exceptionNote, word).toBeTruthy();
    }
  });

  it("practice words: at least 200 unique, all decode consistently", () => {
    expect(DECODER_PRACTICE_WORDS.length).toBeGreaterThanOrEqual(200);
    expect(new Set(DECODER_PRACTICE_WORDS).size).toBe(DECODER_PRACTICE_WORDS.length);
    for (const word of DECODER_PRACTICE_WORDS) assertInvariants(word);
  });
});

describe("decoder confidence and ambiguity", () => {
  it("marks regular words sure, heuristics probable, dictionary words exception", () => {
    expect(decodeWord("bateau").confidence).toBe("sure");
    expect(decodeWord("maison").confidence).toBe("sure");
    expect(decodeWord("parler").confidence).toBe("probable");
    expect(decodeWord("mer").confidence).toBe("probable");
    expect(decodeWord("présent").confidence).toBe("probable");
    expect(decodeWord("texte").confidence).toBe("probable");
    expect(decodeWord("femme").confidence).toBe("exception");
    expect(decodeWord("oignon").confidence).toBe("exception");
  });

  it("flags plus / est / tous / président / unknown -ent as ambiguous with alternatives", () => {
    for (const word of ["plus", "est", "tous", "président", "content", "six", "dix", "huit", "vingt"]) {
      const d = decodeWord(word);
      expect(d.confidence, word).toBe("ambiguous");
      expect(d.alternatives?.length, word).toBeGreaterThanOrEqual(1);
      expect(d.alternatives?.[0].ipa, word).not.toBe(d.ipa);
    }
    expect(decodeWord("président").alternatives?.[0].ipa).toBe("pʁezid");
    expect(decodeWord("plus").alternatives?.[0].ipa).toBe("ply");
    expect(decodeWord("est").alternatives?.[0].ipa).toBe("ɛst");
    expect(decodeWord("tous").alternatives?.[0].ipa).toBe("tu");
    // unknown -ent verb-looking form: ambiguous, silent primary
    const unknown = decodeWord("téléphonent");
    expect(unknown.confidence).toBe("ambiguous");
    expect(unknown.ipa).toBe("telefɔn");
    expect(unknown.alternatives?.[0].ipa).toBe("telefɔnɑ̃");
  });
});

describe("decodePhrase liaison", () => {
  const liaison = (phrase: string, index: number) =>
    decodePhrase(phrase).words[index].liaisonAfter;

  it("obligatory liaison after determiners, pronouns, est/sont", () => {
    expect(liaison("les enfants", 0)).toMatchObject({ sound: "z", kind: "obligatory" });
    expect(liaison("des amis", 0)).toMatchObject({ sound: "z", kind: "obligatory" });
    expect(liaison("mes enfants", 0)).toMatchObject({ sound: "z", kind: "obligatory" });
    expect(liaison("aux enfants", 0)).toMatchObject({ sound: "z", kind: "obligatory" });
    expect(liaison("nous avons", 0)).toMatchObject({ sound: "z", kind: "obligatory" });
    expect(liaison("vous avez", 0)).toMatchObject({ sound: "z", kind: "obligatory" });
    expect(liaison("ils arrivent", 0)).toMatchObject({ sound: "z", kind: "obligatory" });
    expect(liaison("elles écoutent", 0)).toMatchObject({ sound: "z", kind: "obligatory" });
    expect(liaison("il est ici", 1)).toMatchObject({ sound: "t", kind: "obligatory" });
    expect(liaison("ils sont ici", 1)).toMatchObject({ sound: "t", kind: "obligatory" });
    expect(liaison("mon ami", 0)).toMatchObject({ sound: "n", kind: "obligatory" });
    expect(liaison("un ami", 0)).toMatchObject({ sound: "n", kind: "obligatory" });
    expect(liaison("bon ami", 0)).toMatchObject({ sound: "n", kind: "obligatory" });
    expect(liaison("grand arbre", 0)).toMatchObject({ sound: "t", kind: "obligatory" });
    expect(liaison("petit enfant", 0)).toMatchObject({ sound: "t", kind: "obligatory" });
    expect(liaison("en avion", 0)).toMatchObject({ sound: "n", kind: "obligatory" });
    expect(liaison("chez elle", 0)).toMatchObject({ sound: "z", kind: "obligatory" });
    expect(liaison("très important", 0)).toMatchObject({ sound: "z", kind: "obligatory" });
    expect(liaison("deux enfants", 0)).toMatchObject({ sound: "z", kind: "obligatory" });
    expect(liaison("neuf ans", 0)).toMatchObject({ sound: "v", kind: "obligatory" });
    expect(liaison("les yeux", 0)).toMatchObject({ sound: "z", kind: "obligatory" });
    expect(liaison("les hôtels", 0)).toMatchObject({ sound: "z", kind: "obligatory" });
  });

  it("forbidden liaison after et, before h aspiré, after singular nouns", () => {
    expect(liaison("et elle", 0)).toMatchObject({ kind: "forbidden" });
    expect(liaison("les héros", 0)).toMatchObject({ sound: "z", kind: "forbidden" });
    expect(liaison("les haricots", 0)).toMatchObject({ kind: "forbidden" });
    expect(liaison("les huit", 0)).toMatchObject({ kind: "forbidden" });
    expect(liaison("le chat arrive", 1)).toMatchObject({ sound: "t", kind: "forbidden" });
    expect(liaison("un enfant arrive", 1)).toMatchObject({ kind: "forbidden" });
    expect(liaison("le président américain", 1)).toMatchObject({ kind: "forbidden" });
    expect(liaison("les héros aussi", 1)).toMatchObject({ kind: "forbidden" });
    expect(liaison("le pays entier", 1)).toMatchObject({ kind: "forbidden" });
  });

  it("optional liaison elsewhere, none before consonants", () => {
    expect(liaison("je vais aller", 1)).toMatchObject({ sound: "z", kind: "optional" });
    expect(liaison("pas encore", 0)).toMatchObject({ sound: "z", kind: "optional" });
    expect(liaison("les enfants arrivent", 1)).toMatchObject({ kind: "optional" });
    expect(liaison("aller à Paris", 0)).toMatchObject({ sound: "ʁ", kind: "optional" });
    expect(decodePhrase("les livres").words[0].liaisonAfter).toBeUndefined();
    expect(decodePhrase("nous parlons").words[0].liaisonAfter).toBeUndefined();
    expect(decodePhrase("avec elle").words[0].liaisonAfter).toBeUndefined();
  });

  it("splits elisions, keeps raw tokens, builds breath groups", () => {
    const phrase = decodePhrase("l'école est grande, les enfants arrivent");
    expect(phrase.words.map((w) => w.raw)).toEqual([
      "l'", "école", "est", "grande", "les", "enfants", "arrivent",
    ]);
    expect(phrase.words[0].decode.ipa).toBe("l");
    expect(phrase.words[1].decode.ipa).toBe("ekɔl");
    expect(phrase.breathGroups).toEqual([
      "l'école est grande",
      "les enfants arrivent",
    ]);
    const long = decodePhrase("je vais à la maison et je mange avec mes amis");
    expect(long.breathGroups.length).toBeGreaterThanOrEqual(2);
    expect(decodePhrase("").words).toEqual([]);
    expect(decodePhrase("   ").breathGroups).toEqual([]);
  });
});
