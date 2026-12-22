import type {
  BugReport,
  Product,
  Requirement,
  Sprint,
  UseCase,
} from "@/types/qa";

export const mockProducts: Product[] = [
  { id: "p1", name: "Portal de Clientes" },
  { id: "p2", name: "App Móvil de Pagos" },
];

export const mockSprints: Sprint[] = [
  { id: "s1", productId: "p1", name: "Sprint 1 - Autenticación" },
  { id: "s2", productId: "p1", name: "Sprint 2 - Perfil de usuario" },
  { id: "s3", productId: "p2", name: "Sprint 1 - Transferencias" },
];

export const mockRequirements: Requirement[] = [
  {
    id: "r1",
    sprintId: "s1",
    title: "Inicio de sesión con correo y contraseña",
    rawText:
      "El usuario debe poder iniciar sesión con correo y contraseña. Tras 5 intentos fallidos consecutivos la cuenta se bloquea 15 minutos. Existe un enlace para recuperar la contraseña por correo.",
    prdVersion: "v1",
    sourceType: "prd_md",
  },
  {
    id: "r2",
    sprintId: "s1",
    title: "Cierre de sesión",
    rawText:
      "El usuario puede cerrar sesión desde el menú principal. Al hacerlo se invalida la sesión y se redirige a la pantalla de login.",
    prdVersion: "v1",
    sourceType: "prd_md",
  },
];

export const mockUseCases: UseCase[] = [
  {
    id: "uc1",
    sprintId: "s1",
    requirementId: "r1",
    title: "Inicio de sesión exitoso con credenciales válidas",
    given: [
      "que el usuario tiene una cuenta activa registrada",
      "se encuentra en la pantalla de inicio de sesión",
    ],
    when: [
      "ingresa su correo electrónico válido registrado",
      "ingresa su contraseña correcta",
      "presiona el botón 'Iniciar sesión'",
    ],
    then: [
      "el sistema autentica al usuario correctamente",
      "redirige al panel principal mostrando el nombre del usuario",
    ],
    status: "approved",
    isExample: true,
  },
  {
    id: "uc2",
    sprintId: "s1",
    requirementId: "r1",
    title: "Bloqueo de cuenta tras 5 intentos fallidos",
    given: [
      "que el usuario tiene una cuenta activa con 0 intentos fallidos previos",
      "se encuentra en la pantalla de inicio de sesión",
    ],
    when: [
      "ingresa su correo válido con una contraseña incorrecta 5 veces consecutivas",
      "intenta iniciar sesión nuevamente con la contraseña correcta",
    ],
    then: [
      "el sistema bloquea la cuenta durante 15 minutos",
      "muestra un mensaje indicando el bloqueo temporal y no permite el acceso",
    ],
    status: "approved",
    isExample: true,
  },
  {
    id: "uc3",
    sprintId: "s1",
    requirementId: "r1",
    title: "Recuperación de contraseña por correo",
    given: [
      "que el usuario tiene una cuenta activa con acceso a su correo",
      "se encuentra en la pantalla de inicio de sesión",
    ],
    when: [
      "presiona el enlace '¿Olvidaste tu contraseña?'",
      "ingresa su correo registrado y confirma el envío",
    ],
    then: [
      "el sistema envía un correo con el enlace de restablecimiento",
      "muestra un mensaje de confirmación en pantalla",
    ],
    status: "approved",
    isExample: false,
  },
  {
    id: "uc4",
    sprintId: "s1",
    requirementId: "r2",
    title: "Cierre de sesión desde el menú principal",
    given: ["que el usuario tiene una sesión activa en el portal"],
    when: [
      "abre el menú principal",
      "selecciona la opción 'Cerrar sesión'",
    ],
    then: [
      "la sesión actual se invalida en el servidor",
      "el sistema redirige a la pantalla de inicio de sesión",
    ],
    status: "draft",
    isExample: false,
  },
];

export const mockBugs: BugReport[] = [
  {
    id: "b1",
    productId: "p1",
    sprintId: "s1",
    useCaseId: "uc2",
    title: "La cuenta no se bloquea al 5.º intento fallido",
    category: "release_blocker",
    environment: "QA",
    client: "autos_metricamovil",
    poCriteria: "HU 1.2 · Bloqueo temporal de 15 minutos tras 5 intentos fallidos",
    stepsToReproduce:
      "1. Ir al login. 2. Fallar la contraseña 5 veces. 3. Intentar con la correcta: el acceso se permite.",
    evidences: ["ev/login-5-intentos.gif", "ev/respuesta-api-200.png"],
  },
  {
    id: "b2",
    productId: "p1",
    sprintId: "s1",
    useCaseId: "uc1",
    title: "El botón 'Iniciar sesión' se desalinea en pantallas pequeñas",
    category: "design_ux",
    environment: "QA",
    client: "Múltiple cliente",
    poCriteria: "Prototipo UX · Botón centrado con ancho completo en móvil",
    stepsToReproduce:
      "1. Abrir el login en un viewport de 320px. 2. Observar el botón fuera del contenedor.",
    evidences: ["ev/login-mobile-320px.jpg"],
  },
];
