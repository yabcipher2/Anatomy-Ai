import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Skeletal anatomy seed.
 *
 * Source of truth for the structures that back
 * `apps/web/public/models/skeleton.glb`, which was assembled from BodyParts3D
 * 4.0 (DBCLS, CC BY 4.0 — see `docs/ANATOMY-3D-ASSETS.md` §3.11).
 *
 * Only bones that exist as separately named meshes in that file get a record:
 * 118 bone types, each covering the left and right mesh where both sides are
 * present. Structure that BodyParts3D 4.0 does not model (the coccyx and the
 * auditory ossicles) is deliberately absent rather than invented.
 *
 * The hierarchy is the learning hierarchy proposed for the explorer:
 *   Human Skeleton → Axial / Appendicular → region → individual bone.
 * It is four levels from the root, which is the deepest the hierarchy endpoint
 * returns.
 *
 * Idempotent: upsert keyed on the unique `slug`, so running twice creates no
 * duplicates. Existing rows are not overwritten.
 *
 * Content is English only. The API falls back to `en` for am / ar / fr / es / om,
 * which still need professional review.
 */

const SKELETON_SOURCE =
  'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International (https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)';

type ScaleLevel = 'BODY_SYSTEM' | 'ORGAN' | 'STRUCTURE';

/** "index finger" -> "Index Finger", so digit names read consistently. */
const titleCase = (value: string) =>
  value.replace(/\b[a-z]/g, (character) => character.toUpperCase());

interface SeedNode {
  slug: string;
  name: string;
  parent: string | null;
  scaleLevel: ScaleLevel;
  scientificName?: string;
  description: string;
  function: string;
  clinical?: string;
}

const BONE_COLOR = '#E8DFC8';
const GROUP_COLOR = '#C9BFA6';

/** Region and system nodes: the scaffolding of the learning hierarchy. */
const GROUP_NODES: SeedNode[] = [
  {
    slug: 'skeleton',
    name: 'Human Skeleton',
    parent: null,
    scaleLevel: 'BODY_SYSTEM',
    scientificName: 'Systema skeletale',
    description:
      'The human skeleton is the framework of bones that supports the body. An adult skeleton has 206 bones, usually divided into the axial skeleton (skull, vertebral column, ribs and sternum) and the appendicular skeleton (limbs and the girdles that attach them).',
    function:
      'Supports and shapes the body, protects internal organs, provides attachment for muscles so the body can move, stores minerals such as calcium and phosphate, and houses the bone marrow that produces blood cells.',
  },
  {
    slug: 'axial-skeleton',
    name: 'Axial Skeleton',
    parent: 'skeleton',
    scaleLevel: 'ORGAN',
    scientificName: 'Skeleton axiale',
    description:
      'The axial skeleton is the central part of the skeleton. It comprises the skull, the vertebral column, the ribs and the sternum — 80 bones in the adult.',
    function:
      'Forms the central axis of the body, protects the brain, spinal cord and thoracic organs, and provides attachment for the muscles of the head, neck and trunk.',
  },
  {
    slug: 'appendicular-skeleton',
    name: 'Appendicular Skeleton',
    parent: 'skeleton',
    scaleLevel: 'ORGAN',
    scientificName: 'Skeleton appendiculare',
    description:
      'The appendicular skeleton is made up of the bones of the limbs together with the pectoral and pelvic girdles that attach them to the axial skeleton — 126 bones in the adult.',
    function:
      'Allows movement of the limbs, and attaches the arms and legs to the trunk through the shoulder and pelvic girdles.',
  },
  {
    slug: 'skull',
    name: 'Skull',
    parent: 'axial-skeleton',
    scaleLevel: 'ORGAN',
    scientificName: 'Cranium',
    description:
      'The skull is the bony framework of the head. It consists of the cranium, which encloses the brain, and the facial skeleton, which supports the face and forms the orbits, nasal cavity and jaws.',
    function:
      'Protects the brain and the organs of sight, hearing, smell and taste, supports the face, and provides attachment for the muscles of chewing and facial expression.',
  },
  {
    slug: 'vertebral-column',
    name: 'Vertebral Column',
    parent: 'axial-skeleton',
    scaleLevel: 'ORGAN',
    scientificName: 'Columna vertebralis',
    description:
      'The vertebral column (spine) is a flexible column of 24 movable vertebrae — 7 cervical, 12 thoracic and 5 lumbar — below which the sacrum and the coccyx complete the column. Between the vertebrae lie the intervertebral discs.',
    function:
      'Supports the head and trunk, protects the spinal cord and the roots of the spinal nerves, and allows the trunk to bend, extend and rotate.',
  },
  {
    slug: 'ribs',
    name: 'Ribs',
    parent: 'axial-skeleton',
    scaleLevel: 'ORGAN',
    scientificName: 'Costae',
    description:
      'The ribs are twelve pairs of curved flat bones that form the thoracic cage with the sternum and the thoracic vertebrae. Ribs 1–7 are true ribs, ribs 8–10 are false ribs and ribs 11–12 are floating ribs.',
    function:
      'Protect the heart, lungs and great vessels, and move during breathing so that the volume of the thoracic cavity changes.',
  },
  {
    slug: 'sternum',
    name: 'Sternum',
    parent: 'axial-skeleton',
    scaleLevel: 'ORGAN',
    scientificName: 'Sternum',
    description:
      'The sternum (breastbone) is a flat bone in the midline of the anterior chest. It consists of the manubrium, the body and the xiphoid process, and the costal cartilages of the ribs attach to its sides.',
    function:
      'Protects the heart and great vessels, anchors the rib cage at the front, and provides attachment for the clavicles, the diaphragm and the abdominal muscles.',
  },
  {
    slug: 'hyoid-bone',
    name: 'Hyoid Bone',
    parent: 'axial-skeleton',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Os hyoideum',
    description:
      'The hyoid is a small U-shaped bone in the anterior neck, between the mandible and the larynx. It is the only bone in the body that does not articulate with another bone; it is suspended by muscles.',
    function:
      'Supports the tongue, helps keep the upper airway open, and moves during swallowing, speech and chewing.',
    clinical:
      'A fractured hyoid is uncommon and is looked for when strangulation is suspected.',
  },
  {
    slug: 'pectoral-girdle',
    name: 'Pectoral Girdle',
    parent: 'appendicular-skeleton',
    scaleLevel: 'ORGAN',
    scientificName: 'Cingulum pectorale',
    description:
      'The pectoral girdle is the set of bones that connects each upper limb to the axial skeleton: the clavicle and the scapula.',
    function:
      'Positions the shoulder joint and gives the arm a wide range of movement; the clavicle is the only bony strut between the arm and the trunk.',
  },
  {
    slug: 'upper-limbs',
    name: 'Upper Limbs',
    parent: 'appendicular-skeleton',
    scaleLevel: 'ORGAN',
    scientificName: 'Membrum superius',
    description:
      'The upper limb consists of the humerus in the arm, the radius and ulna in the forearm, and the carpals, metacarpals and phalanges of the hand.',
    function:
      'Reaches, grasps and manipulates objects, and carries loads; the hand provides fine control and sensation.',
  },
  {
    slug: 'pelvic-girdle',
    name: 'Pelvic Girdle',
    parent: 'appendicular-skeleton',
    scaleLevel: 'ORGAN',
    scientificName: 'Cingulum pelvicum',
    description:
      'The pelvic girdle is formed by the two hip bones, each made of the fused ilium, ischium and pubis. It joins the two lower limbs to the axial skeleton at the sacrum and forms the bony pelvis.',
    function:
      'Transfers the weight of the upper body to the lower limbs, protects the pelvic organs, and acts as a ring through which the birth canal passes.',
  },
  {
    slug: 'lower-limbs',
    name: 'Lower Limbs',
    parent: 'appendicular-skeleton',
    scaleLevel: 'ORGAN',
    scientificName: 'Membrum inferius',
    description:
      'The lower limb consists of the femur in the thigh, the patella at the knee, the tibia and fibula in the leg, and the tarsals, metatarsals and phalanges of the foot.',
    function:
      'Supports the weight of the body, provides balance, and produces walking, running and jumping.',
  },
];

/** Bones of the skull, including the paired bones and the irregular bones. */
const SKULL_BONES: SeedNode[] = [
  {
    slug: 'frontal-bone',
    name: 'Frontal Bone',
    parent: 'skull',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Os frontale',
    description:
      'The frontal bone forms the forehead, the roof of the orbits and the front part of the cranial vault. It contains the frontal sinuses above the orbits.',
    function:
      'Protects the frontal lobes of the brain and forms the upper margin of the orbits.',
    clinical:
      'Fractures of the frontal bone can involve the frontal sinus, and the sinus is a common site of infection.',
  },
  {
    slug: 'parietal-bone',
    name: 'Parietal Bone',
    parent: 'skull',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Os parietale',
    description:
      'The parietal bones are a paired bone that forms the greater part of the roof and sides of the skull. The two sides meet in the midline at the sagittal suture.',
    function: 'Forms the cranial vault and protects the parietal lobes of the brain.',
  },
  {
    slug: 'temporal-bone',
    name: 'Temporal Bone',
    parent: 'skull',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Os temporale',
    description:
      'The temporal bones are a paired bone that forms part of the side and base of the skull. They house the middle and inner ear and contain the mastoid air cells.',
    function:
      'Protects the organs of hearing and balance, and forms the temporomandibular joint with the mandible.',
    clinical:
      'A fracture through the petrous part can damage the facial nerve or cause bleeding from the ear.',
  },
  {
    slug: 'occipital-bone',
    name: 'Occipital Bone',
    parent: 'skull',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Os occipitale',
    description:
      'The occipital bone forms the back and part of the base of the skull. Its foramen magnum transmits the spinal cord, and its condyles articulate with the atlas.',
    function:
      'Protects the cerebellum and brainstem, and forms the atlanto-occipital joint that allows the head to nod.',
  },
  {
    slug: 'sphenoid-bone',
    name: 'Sphenoid Bone',
    parent: 'skull',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Os sphenoidale',
    description:
      'The sphenoid bone is a butterfly-shaped bone at the base of the skull. It articulates with every other cranial bone and the pituitary gland sits in its sella turcica.',
    function:
      'Forms part of the cranial base and the orbits, and surrounds the pituitary gland and the optic nerves.',
    clinical:
      'A pituitary tumour is approached surgically through the sphenoid sinus (transsphenoidal route).',
  },
  {
    slug: 'ethmoid-bone',
    name: 'Ethmoid Bone',
    parent: 'skull',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Os ethmoidale',
    description:
      'The ethmoid bone is a small, spongy bone between the orbits. It forms the roof and part of the lateral walls of the nasal cavity, part of the nasal septum and the cribriform plate.',
    function:
      'Supports the olfactory nerves as they pass from the nasal cavity to the brain, and forms part of the nasal airway.',
    clinical:
      'A fracture of the cribriform plate can cause cerebrospinal fluid to leak through the nose.',
  },
  {
    slug: 'vomer',
    name: 'Vomer',
    parent: 'skull',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Vomer',
    description:
      'The vomer is a thin, unpaired bone that forms the lower and posterior part of the nasal septum.',
    function: 'Divides the nasal cavity in the midline and supports the nasal septum.',
  },
  {
    slug: 'lacrimal-bone',
    name: 'Lacrimal Bone',
    parent: 'skull',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Os lacrimale',
    description:
      'The lacrimal bones are the smallest bones of the face. Each forms part of the medial wall of an orbit and contains the lacrimal groove that leads to the nasolacrimal duct.',
    function: 'Forms part of the orbital wall and carries the nasolacrimal duct.',
  },
  {
    slug: 'nasal-bone',
    name: 'Nasal Bone',
    parent: 'skull',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Os nasale',
    description:
      'The nasal bones are a small paired bone that forms the bridge of the nose.',
    function: 'Supports the upper part of the nose and protects the nasal airway.',
    clinical: 'The nasal bones are the most commonly fractured bones of the face.',
  },
  {
    slug: 'palatine-bone',
    name: 'Palatine Bone',
    parent: 'skull',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Os palatinum',
    description:
      'The palatine bones are a paired bone that forms the posterior part of the hard palate, part of the floor of each orbit and part of the lateral wall of the nasal cavity.',
    function: 'Completes the hard palate and forms part of the nasal cavity and orbit.',
  },
  {
    slug: 'zygomatic-bone',
    name: 'Zygomatic Bone',
    parent: 'skull',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Os zygomaticum',
    description:
      'The zygomatic bones form the cheekbones and the lateral wall and floor of the orbits. Each has a temporal process that meets the zygomatic process of the temporal bone.',
    function:
      'Forms the prominence of the cheek, protects the eye and provides attachment for the masseter muscle.',
    clinical: 'A blow to the cheek can fracture the zygomatic arch and the orbital floor.',
  },
  {
    slug: 'maxilla',
    name: 'Maxilla',
    parent: 'skull',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Maxilla',
    description:
      'The maxillae form the upper jaw and carry the upper teeth. Each contributes to the hard palate, the floor of the orbit, the lateral wall of the nasal cavity and the maxillary sinus.',
    function:
      'Supports the upper teeth, forms the roof of the mouth and part of the orbit, and shapes the midface.',
  },
  {
    slug: 'mandible',
    name: 'Mandible',
    parent: 'skull',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Mandibula',
    description:
      'The mandible is the lower jaw. It is the largest and strongest bone of the face and the only movable bone of the skull, articulating with the temporal bones at the temporomandibular joints.',
    function:
      'Carries the lower teeth and moves during chewing, speaking and swallowing.',
    clinical:
      'Mandibular fractures most often involve the angle, the condyle or the body, and can injure the inferior alveolar nerve.',
  },
  {
    slug: 'inferior-nasal-concha',
    name: 'Inferior Nasal Concha',
    parent: 'skull',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Concha nasalis inferior',
    description:
      'The inferior nasal conchae are a paired, scroll-like bone on the lateral wall of the nasal cavity, below the middle concha of the ethmoid bone.',
    function:
      'Turbinates and humidifies inspired air, and warms and filters it before it reaches the lungs.',
  },
];

/** One record per vertebral level that the model contains separately. */
function vertebraNodes(): SeedNode[] {
  const ordinals = [
    '',
    'First',
    'Second',
    'Third',
    'Fourth',
    'Fifth',
    'Sixth',
    'Seventh',
    'Eighth',
    'Ninth',
    'Tenth',
    'Eleventh',
    'Twelfth',
  ];
  const slugPrefix = (n: string) => n.toLowerCase() + '-';

  const nodes: SeedNode[] = [
    {
      slug: 'atlas',
      name: 'Atlas (C1)',
      parent: 'vertebral-column',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Atlas',
      description:
        'The atlas is the first cervical vertebra. It has no body and no spinous process; its ring articulates with the occipital condyles above and the axis below.',
      function:
        'Supports the skull and allows the head to nod (yes movement) at the atlanto-occipital joint.',
      clinical:
        'Fractures of the atlas are usually caused by axial loading, such as a diving injury.',
    },
    {
      slug: 'axis',
      name: 'Axis (C2)',
      parent: 'vertebral-column',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Axis',
      description:
        'The axis is the second cervical vertebra. Its upward projection, the dens (odontoid process), forms the pivot around which the atlas and the head rotate.',
      function:
        'Allows the head to turn from side to side (no movement) at the atlanto-axial joint.',
      clinical:
        'A fracture of the dens is a serious injury that can destabilise the upper cervical spine.',
    },
  ];

  for (let i = 3; i <= 7; i += 1) {
    nodes.push({
      slug: `${slugPrefix(ordinals[i])}cervical-vertebra`,
      name: `${ordinals[i]} Cervical Vertebra (C${i})`,
      parent: 'vertebral-column',
      scaleLevel: 'STRUCTURE',
      scientificName: `Vertebra cervicalis ${i}`,
      description: `The ${ordinals[i].toLowerCase()} cervical vertebra is one of the seven vertebrae of the neck. Cervical vertebrae have a small body, a bifid spinous process and a transverse foramen through which the vertebral artery passes.`,
      function:
        'Supports the head, allows movement of the neck and protects the cervical spinal cord.',
      clinical:
        'The cervical spine is a common site of whiplash injury and degenerative disc disease.',
    });
  }

  for (let i = 1; i <= 12; i += 1) {
    nodes.push({
      slug: `${slugPrefix(ordinals[i])}thoracic-vertebra`,
      name: `${ordinals[i]} Thoracic Vertebra (T${i})`,
      parent: 'vertebral-column',
      scaleLevel: 'STRUCTURE',
      scientificName: `Vertebra thoracica ${i}`,
      description: `The ${ordinals[i].toLowerCase()} thoracic vertebra is one of the twelve vertebrae of the thorax. Thoracic vertebrae are larger than cervical vertebrae and bear costal facets that articulate with the ribs.`,
      function:
        'Supports the thorax, anchors the ribs and protects the thoracic spinal cord.',
      clinical:
        'Osteoporotic compression fractures are common in the lower thoracic spine.',
    });
  }

  for (let i = 1; i <= 5; i += 1) {
    nodes.push({
      slug: `${slugPrefix(ordinals[i])}lumbar-vertebra`,
      name: `${ordinals[i]} Lumbar Vertebra (L${i})`,
      parent: 'vertebral-column',
      scaleLevel: 'STRUCTURE',
      scientificName: `Vertebra lumbalis ${i}`,
      description: `The ${ordinals[i].toLowerCase()} lumbar vertebra is one of the five lumbar vertebrae. They are the largest and strongest movable vertebrae and carry most of the weight of the upper body.`,
      function:
        'Bears the weight of the trunk, allows bending and twisting, and protects the lumbar spinal cord and nerve roots.',
      clinical:
        'The lower lumbar levels are the most common site of disc herniation and spondylolisthesis.',
    });
  }

  nodes.push({
    slug: 'sacrum',
    name: 'Sacrum',
    parent: 'vertebral-column',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Os sacrum',
    description:
      'The sacrum is a triangular bone formed by five fused sacral vertebrae. It forms the posterior wall of the pelvis, articulates with the fifth lumbar vertebra above and the hip bones at the sacroiliac joints.',
    function:
      'Transmits the weight of the trunk to the pelvic girdle and protects the sacral nerve roots.',
    clinical:
      'Sacral fractures and sacroiliac joint dysfunction can follow high-energy trauma or pregnancy.',
  });

  return nodes;
}

/** Ribs, with the correct true / false / floating classification. */
function ribNodes(): SeedNode[] {
  const ordinals = [
    '',
    'First',
    'Second',
    'Third',
    'Fourth',
    'Fifth',
    'Sixth',
    'Seventh',
    'Eighth',
    'Ninth',
    'Tenth',
    'Eleventh',
    'Twelfth',
  ];

  return ordinals.slice(1).map((ordinal, index) => {
    const number = index + 1;
    const type =
      number <= 7
        ? 'Its anterior end joins the sternum through its own costal cartilage, so it is a true rib.'
        : number <= 10
          ? 'Its costal cartilage joins the cartilage of the rib above rather than the sternum directly, so it is a false rib.'
          : 'Its anterior end is free in the muscles of the abdominal wall and does not reach the sternum, so it is a floating rib.';

    return {
      slug: `${ordinal.toLowerCase()}-rib`,
      name: `${ordinal} Rib`,
      parent: 'ribs',
      scaleLevel: 'STRUCTURE',
      scientificName: `Costa ${number}`,
      description: `The ${ordinal.toLowerCase()} rib is one of the twelve pairs of curved flat bones of the thorax. Its posterior end articulates with the ${ordinal.toLowerCase()} thoracic vertebra. ${type}`,
      function:
        'Protects the underlying thoracic organs and moves during breathing so that the volume of the chest changes.',
      clinical:
        number >= 4 && number <= 9
          ? 'The middle ribs are the ones most often fractured by blunt chest trauma.'
          : undefined,
    } as SeedNode;
  });
}

const STERNUM_BONES: SeedNode[] = [
  {
    slug: 'manubrium-of-sternum',
    name: 'Manubrium of Sternum',
    parent: 'sternum',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Manubrium sterni',
    description:
      'The manubrium is the broad upper part of the sternum. It articulates with the clavicles and with the first two ribs, and joins the body of the sternum at the sternal angle.',
    function:
      'Anchors the clavicles and upper ribs, and protects the great vessels at the top of the chest.',
  },
  {
    slug: 'body-of-sternum',
    name: 'Body of Sternum',
    parent: 'sternum',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Corpus sterni',
    description:
      'The body of the sternum is the long middle part of the sternum. The costal cartilages of the second to seventh ribs attach to its sides.',
    function:
      'Protects the heart and anchors the rib cartilages at the front of the chest.',
  },
  {
    slug: 'xiphoid-process',
    name: 'Xiphoid Process',
    parent: 'sternum',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Processus xiphoideus',
    description:
      'The xiphoid process is the small, pointed lower end of the sternum. It is cartilaginous in youth and usually ossifies in adulthood.',
    function:
      'Provides attachment for the diaphragm and the rectus abdominis, and marks the lower limit of the sternum.',
    clinical:
      'Vigorous chest compressions or a direct blow can fracture the xiphoid process.',
  },
];

const PECTORAL_BONES: SeedNode[] = [
  {
    slug: 'clavicle',
    name: 'Clavicle',
    parent: 'pectoral-girdle',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Clavicula',
    description:
      'The clavicle (collarbone) is an S-shaped long bone that runs from the manubrium of the sternum to the acromion of the scapula. It lies just under the skin at the base of the neck.',
    function:
      'Holds the shoulder away from the trunk, transmits forces from the arm to the axial skeleton and protects the brachial plexus and subclavian vessels.',
    clinical:
      'The clavicle is one of the most commonly fractured bones, usually after a fall onto the shoulder.',
  },
  {
    slug: 'scapula',
    name: 'Scapula',
    parent: 'pectoral-girdle',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Scapula',
    description:
      'The scapula (shoulder blade) is a flat, triangular bone on the back of the thorax. Its glenoid cavity articulates with the head of the humerus, and its spine ends in the acromion.',
    function:
      'Forms the socket of the shoulder joint, provides attachment for the rotator cuff and back muscles, and slides on the thorax to position the arm.',
  },
];

/** Carpals, metacarpals and hand phalanges. */
function upperLimbBones(): SeedNode[] {
  const carpals: SeedNode[] = [
    {
      slug: 'scaphoid',
      name: 'Scaphoid',
      parent: 'upper-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Os scaphoideum',
      description:
        'The scaphoid is a boat-shaped carpal bone on the radial side of the wrist, articulating with the radius and the trapezium.',
      function: 'Links the forearm to the thumb side of the hand and stabilises the wrist.',
      clinical:
        'The most commonly fractured carpal bone; the fracture risks avascular necrosis of the proximal fragment.',
    },
    {
      slug: 'lunate',
      name: 'Lunate',
      parent: 'upper-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Os lunatum',
      description:
        'The lunate is a crescent-shaped carpal bone in the middle of the proximal carpal row, articulating with the radius.',
      function: 'Transmits load from the radius to the carpus and allows the wrist to move.',
      clinical: 'The lunate is the carpal bone most often dislocated (perilunate dislocation).',
    },
    {
      slug: 'triquetral-bone',
      name: 'Triquetral Bone',
      parent: 'upper-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Os triquetrum',
      description:
        'The triquetral is a pyramidal carpal bone on the ulnar side of the proximal carpal row, articulating with the pisiform and the hamate.',
      function: 'Stabilises the ulnar side of the wrist.',
      clinical: 'A dorsal avulsion fracture of the triquetral is a common wrist injury.',
    },
    {
      slug: 'pisiform',
      name: 'Pisiform',
      parent: 'upper-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Os pisiforme',
      description:
        'The pisiform is a small pea-shaped bone that lies within the tendon of flexor carpi ulnaris, in front of the triquetral.',
      function:
        'Acts as a sesamoid for the flexor carpi ulnaris tendon and gives it a mechanical advantage.',
    },
    {
      slug: 'trapezium',
      name: 'Trapezium',
      parent: 'upper-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Os trapezium',
      description:
        'The trapezium is a carpal bone in the distal row on the radial side. It articulates with the first metacarpal at the saddle joint of the thumb.',
      function: 'Allows the thumb its wide range of movement, including opposition.',
      clinical:
        'Osteoarthritis of the first carpometacarpal joint at the trapezium is very common.',
    },
    {
      slug: 'trapezoid',
      name: 'Trapezoid',
      parent: 'upper-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Os trapezoideum',
      description:
        'The trapezoid is the smallest bone of the distal carpal row. It articulates with the second metacarpal.',
      function: 'Stabilises the index ray and transmits load across the wrist.',
    },
    {
      slug: 'capitate',
      name: 'Capitate',
      parent: 'upper-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Os capitatum',
      description:
        'The capitate is the largest carpal bone. It lies in the centre of the wrist and articulates with the third metacarpal.',
      function:
        'Forms the central axis of the carpus and transmits most of the load from the hand to the forearm.',
    },
    {
      slug: 'hamate',
      name: 'Hamate',
      parent: 'upper-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Os hamatum',
      description:
        'The hamate is a carpal bone in the distal row on the ulnar side. Its hook-like hamulus forms part of the carpal tunnel.',
      function: 'Stabilises the ring and little fingers and forms part of the carpal tunnel.',
      clinical: 'A fracture of the hook of the hamate is seen in racket and bat sports.',
    },
  ];

  const metacarpals: SeedNode[] = [
    '',
    'First',
    'Second',
    'Third',
    'Fourth',
    'Fifth',
  ].slice(1).map((ordinal, index) => ({
    slug: `${ordinal.toLowerCase()}-metacarpal-bone`,
    name: `${ordinal} Metacarpal Bone`,
    parent: 'upper-limbs',
    scaleLevel: 'STRUCTURE' as ScaleLevel,
    scientificName: `Os metacarpale ${index + 1}`,
    description: `The ${ordinal.toLowerCase()} metacarpal bone is one of the five long bones of the palm. It articulates with the carpus proximally and with the proximal phalanx of the same digit distally.`,
    function:
      'Forms the palm, transmits forces from the fingers to the wrist and provides attachment for the small muscles of the hand.',
    clinical:
      index === 0
        ? 'The first metacarpal is commonly fractured at its base (Bennett fracture).'
        : index === 4
          ? 'The fifth metacarpal neck is the site of the common "boxer\'s fracture".'
          : undefined,
  }));

  const handDigits = [
    { digit: 'thumb', levels: ['proximal', 'distal'] },
    { digit: 'index finger', levels: ['proximal', 'middle', 'distal'] },
    { digit: 'middle finger', levels: ['proximal', 'middle', 'distal'] },
    { digit: 'ring finger', levels: ['proximal', 'middle', 'distal'] },
    { digit: 'little finger', levels: ['proximal', 'middle', 'distal'] },
  ];

  const handPhalanges: SeedNode[] = [];
  for (const { digit, levels } of handDigits) {
    for (const level of levels) {
      handPhalanges.push({
        slug: `${level}-phalanx-of-${digit.replace(/\s+/g, '-')}`,
        name: `${titleCase(level)} Phalanx of the ${titleCase(digit)}`,
        parent: 'upper-limbs',
        scaleLevel: 'STRUCTURE',
        description: `The ${level} phalanx of the ${digit} is one of the bones of that finger. ${
          level === 'distal'
            ? 'It carries the nail and ends in a flattened tuft.'
            : 'It is a short long bone with a base, a shaft and a head.'
        }`,
        function:
          'Lengthens the finger and provides attachment for the flexor and extensor tendons that bend and straighten it.',
        clinical:
          level === 'distal'
            ? 'A crush injury to the distal phalanx can cause a subungual haematoma or a tuft fracture.'
            : undefined,
      });
    }
  }

  return [
    {
      slug: 'humerus',
      name: 'Humerus',
      parent: 'upper-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Humerus',
      description:
        'The humerus is the long bone of the arm. Its head articulates with the glenoid cavity of the scapula, and its distal end forms the elbow joint with the radius and ulna.',
      function:
        'Forms the shoulder and elbow joints and provides attachment for the muscles that move the arm and forearm.',
      clinical:
        'A fracture of the surgical neck can injure the axillary nerve, and a fracture above the elbow can injure the radial nerve.',
    },
    {
      slug: 'radius',
      name: 'Radius',
      parent: 'upper-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Radius',
      description:
        'The radius is the lateral bone of the forearm. Its proximal head articulates with the capitulum of the humerus and its distal end is the widest part of the wrist joint.',
      function:
        'Carries most of the load at the wrist and rotates around the ulna during pronation and supination of the forearm.',
      clinical:
        'A fracture of the distal radius is the most common fracture of the upper limb (Colles fracture).',
    },
    {
      slug: 'ulna',
      name: 'Ulna',
      parent: 'upper-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Ulna',
      description:
        'The ulna is the medial bone of the forearm. Its olecranon forms the point of the elbow, and its trochlear notch articulates with the trochlea of the humerus.',
      function:
        'Forms the hinge of the elbow, stabilises the forearm and provides attachment for the muscles that flex the wrist and fingers.',
    },
    ...carpals,
    ...metacarpals,
    ...handPhalanges,
  ];
}

const PELVIC_BONES: SeedNode[] = [
  {
    slug: 'hip-bone',
    name: 'Hip Bone',
    parent: 'pelvic-girdle',
    scaleLevel: 'STRUCTURE',
    scientificName: 'Os coxae',
    description:
      'The hip bone is a large, irregular bone formed by the fusion of the ilium, ischium and pubis. The two hip bones join posteriorly at the sacrum and anteriorly at the pubic symphysis to form the pelvis.',
    function:
      'Transfers the weight of the upper body to the lower limbs, protects the pelvic organs and provides attachment for the muscles of the hip, abdomen and back.',
    clinical:
      'The hip joint is a common site of osteoarthritis, and hip fractures in older adults usually involve the femoral neck rather than the hip bone itself.',
  },
];

/** Tarsals, metatarsals and toe phalanges, plus the long bones of the leg. */
function lowerLimbBones(): SeedNode[] {
  const tarsals: SeedNode[] = [
    {
      slug: 'calcaneus',
      name: 'Calcaneus',
      parent: 'lower-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Calcaneus',
      description:
        'The calcaneus (heel bone) is the largest tarsal bone. It transmits the weight of the body to the ground and forms the heel, with the talus above it.',
      function:
        'Bears the body weight at heel strike and gives attachment to the Achilles tendon and the plantar fascia.',
      clinical:
        'The most commonly fractured tarsal bone, usually after a fall from a height; it is also the site of plantar fasciitis pain.',
    },
    {
      slug: 'talus',
      name: 'Talus',
      parent: 'lower-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Talus',
      description:
        'The talus lies between the tibia and fibula above and the calcaneus and navicular below. It forms the ankle joint and has no muscle attachments.',
      function:
        'Transmits the weight of the body from the leg to the foot and allows the foot to move at the ankle and subtalar joints.',
      clinical:
        'The talus has a tenuous blood supply, so fractures carry a risk of avascular necrosis.',
    },
    {
      slug: 'navicular-bone',
      name: 'Navicular Bone',
      parent: 'lower-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Os naviculare',
      description:
        'The navicular is a boat-shaped tarsal bone on the medial side of the foot, between the talus and the three cuneiform bones.',
      function: 'Forms part of the medial longitudinal arch and transmits weight to the cuneiforms.',
      clinical: 'Stress fractures of the navicular occur in runners and are easily missed.',
    },
    {
      slug: 'cuboid-bone',
      name: 'Cuboid Bone',
      parent: 'lower-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Os cuboideum',
      description:
        'The cuboid is a tarsal bone on the lateral side of the foot, between the calcaneus and the fourth and fifth metatarsals.',
      function: 'Stabilises the lateral column of the foot and helps form the lateral arch.',
    },
    {
      slug: 'medial-cuneiform-bone',
      name: 'Medial Cuneiform Bone',
      parent: 'lower-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Os cuneiforme mediale',
      description:
        'The medial cuneiform is the largest of the three cuneiform bones. It articulates with the first metatarsal and forms part of the medial arch.',
      function: 'Supports the base of the big toe and the medial longitudinal arch.',
    },
    {
      slug: 'intermediate-cuneiform-bone',
      name: 'Intermediate Cuneiform Bone',
      parent: 'lower-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Os cuneiforme intermedium',
      description:
        'The intermediate cuneiform is the smallest of the three cuneiform bones. It articulates with the second metatarsal.',
      function: 'Stabilises the second ray and the transverse arch of the foot.',
    },
    {
      slug: 'lateral-cuneiform-bone',
      name: 'Lateral Cuneiform Bone',
      parent: 'lower-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Os cuneiforme laterale',
      description:
        'The lateral cuneiform lies between the intermediate cuneiform and the cuboid, and articulates with the third metatarsal.',
      function: 'Stabilises the third ray and the transverse arch of the foot.',
    },
  ];

  const metatarsals: SeedNode[] = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth']
    .slice(1)
    .map((ordinal, index) => ({
      slug: `${ordinal.toLowerCase()}-metatarsal-bone`,
      name: `${ordinal} Metatarsal Bone`,
      parent: 'lower-limbs',
      scaleLevel: 'STRUCTURE' as ScaleLevel,
      scientificName: `Os metatarsale ${index + 1}`,
      description: `The ${ordinal.toLowerCase()} metatarsal bone is one of the five long bones of the midfoot. It articulates with a tarsal bone proximally and with the proximal phalanx of the same toe distally.`,
      function:
        'Forms the arch of the foot, transmits body weight to the toes and provides attachment for the muscles of the foot.',
      clinical:
        index === 4
          ? 'The base of the fifth metatarsal is a common fracture site (Jones fracture).'
          : index === 0
            ? 'The first metatarsal bears the greatest load and is affected by hallux valgus.'
            : undefined,
    }));

  const footDigits = [
    { digit: 'big toe', levels: ['proximal', 'distal'] },
    { digit: 'second toe', levels: ['proximal', 'middle', 'distal'] },
    { digit: 'third toe', levels: ['proximal', 'middle', 'distal'] },
    { digit: 'fourth toe', levels: ['proximal', 'middle', 'distal'] },
    { digit: 'little toe', levels: ['proximal', 'middle', 'distal'] },
  ];

  const footPhalanges: SeedNode[] = [];
  for (const { digit, levels } of footDigits) {
    for (const level of levels) {
      footPhalanges.push({
        slug: `${level}-phalanx-of-${digit.replace(/\s+/g, '-')}`,
        name: `${titleCase(level)} Phalanx of the ${titleCase(digit)}`,
        parent: 'lower-limbs',
        scaleLevel: 'STRUCTURE',
        description: `The ${level} phalanx of the ${digit} is one of the small bones of that toe. ${level === 'distal' ? 'It ends in a flattened tuft.' : 'It is a short long bone with a base, a shaft and a head.'}`,
        function:
          'Helps form the toe, supports the ball of the foot during walking and provides attachment for the tendons that move the toe.',
      });
    }
  }

  return [
    {
      slug: 'femur',
      name: 'Femur',
      parent: 'lower-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Os femoris',
      description:
        'The femur is the longest and strongest bone in the body. Its head articulates with the acetabulum of the hip bone, and its distal condyles form the knee joint with the tibia and patella.',
      function:
        'Carries the weight of the body from the hip to the knee and provides attachment for the powerful muscles of the hip and thigh.',
      clinical:
        'Femoral neck fractures are common in older adults, and femoral shaft fractures can cause significant blood loss.',
    },
    {
      slug: 'patella',
      name: 'Patella',
      parent: 'lower-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Patella',
      description:
        'The patella (kneecap) is the largest sesamoid bone. It lies in the tendon of quadriceps femoris in front of the knee joint.',
      function:
        'Protects the front of the knee and increases the leverage of the quadriceps muscle as the knee extends.',
      clinical:
        'Patellar fractures and patellofemoral pain are common causes of anterior knee pain.',
    },
    {
      slug: 'tibia',
      name: 'Tibia',
      parent: 'lower-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Tibia',
      description:
        'The tibia (shin bone) is the larger and stronger bone of the leg. Its plateau articulates with the femur, and its distal end forms the medial part of the ankle joint.',
      function:
        'Transmits the weight of the body from the knee to the foot and forms the main part of the ankle joint.',
      clinical: 'The tibial shaft is a common site of open fracture because it lies just under the skin.',
    },
    {
      slug: 'fibula',
      name: 'Fibula',
      parent: 'lower-limbs',
      scaleLevel: 'STRUCTURE',
      scientificName: 'Fibula',
      description:
        'The fibula is the slender bone on the lateral side of the leg. Its head articulates with the tibia below the knee, and its lateral malleolus forms the outer part of the ankle.',
      function:
        'Stabilises the ankle joint, carries little body weight and provides attachment for the muscles of the leg.',
      clinical:
        'An isolated fibular fracture above the ankle can indicate a syndesmotic (high ankle) injury.',
    },
    ...tarsals,
    ...metatarsals,
    ...footPhalanges,
  ];
}

const BONE_NODES: SeedNode[] = [
  ...SKULL_BONES,
  ...vertebraNodes(),
  ...ribNodes(),
  ...STERNUM_BONES,
  ...PECTORAL_BONES,
  ...upperLimbBones(),
  ...PELVIC_BONES,
  ...lowerLimbBones(),
];

/** Parents first, so every `parentId` resolves as the script runs. */
const NODES: SeedNode[] = [...GROUP_NODES, ...BONE_NODES];

async function seedSkeleton() {
  console.log('🦴 Seeding skeletal anatomy...');

  try {
    const skeletalSystem = await prisma.anatomySystem.findUnique({
      where: { slug: 'skeletal-system' },
      select: { id: true },
    });

    if (!skeletalSystem) {
      throw new Error(
        'AnatomySystem "skeletal-system" is missing. Run the base seed before the skeleton seed.'
      );
    }

    const ids = new Map<string, string>();

    for (const [index, node] of NODES.entries()) {
      const parentId = node.parent ? ids.get(node.parent) : null;

      if (node.parent && !parentId) {
        throw new Error(`Parent "${node.parent}" for "${node.slug}" was not created first.`);
      }

      const row = await prisma.anatomicalStructure.upsert({
        where: { slug: node.slug },
        update: {},
        create: {
          name: node.name,
          slug: node.slug,
          scientificName: node.scientificName ?? null,
          systemId: skeletalSystem.id,
          parentId,
          scaleLevel: node.scaleLevel,
          description: { en: node.description },
          function: { en: node.function },
          clinicalRelevance: node.clinical ? { en: node.clinical } : undefined,
          defaultColor: node.scaleLevel === 'STRUCTURE' ? BONE_COLOR : GROUP_COLOR,
          opacity: 1.0,
          isInteractive: true,
          isSelectable: true,
          hasLabels: node.scaleLevel === 'STRUCTURE',
          contentStatus: 'PUBLISHED',
          publishedAt: new Date(),
          scientificSource: SKELETON_SOURCE,
          sortOrder: index,
          isActive: true,
        },
      });

      ids.set(node.slug, row.id);
    }

    console.log(`✅ Skeleton structures seeded: ${ids.size}`);
    console.log('🎉 Skeletal anatomy seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding skeletal anatomy:', error);
    throw error;
  }
}

seedSkeleton()
  .then(() => {
    console.log('Database seeding finished');
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
