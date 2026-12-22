import type {
  AiProvider,
  GeneratedUseCaseDraft,
  GenerateUseCasesInput,
} from "@/lib/ai/types";

/**
 * Proveedor local por defecto cuando aún no se configura Gemini ni un agente HTTP (ADK).
 * Genera escenarios en formato Gherkin (Dado / Cuando / Entonces) coherentes con el requisito.
 */
export const mockAiProvider: AiProvider = {
  name: "mock-local",
  async generateUseCases({
    productName,
    requirement,
    examples,
  }: GenerateUseCasesInput): Promise<GeneratedUseCaseDraft[]> {
    const baseTitle = requirement.title.trim();
    const snippet =
      requirement.rawText.length > 140
        ? `${requirement.rawText.slice(0, 140)}...`
        : requirement.rawText;
    const styleNote =
      examples.length > 0
        ? `siguiendo el estilo de ${examples.length} ejemplo(s) aprobado(s) de ${productName}`
        : `en el entorno de ${productName}`;

    return [
      {
        title: `[Flujo principal] ${baseTitle}`,
        given: [
          `que el usuario accede a ${productName} con los permisos necesarios`,
          `se encuentra en el módulo de "${baseTitle}" (${styleNote})`,
        ],
        when: [
          "completa los datos válidos definidos en el requisito",
          "confirma la operación principal",
        ],
        then: [
          `la operación de "${baseTitle}" se completa correctamente`,
          `el sistema cumple con el requisito: ${snippet}`,
        ],
      },
      {
        title: `[Validación de errores] ${baseTitle} con datos inválidos`,
        given: [
          `que el usuario se encuentra en la pantalla de "${baseTitle}" dentro de ${productName}`,
        ],
        when: [
          "deja campos obligatorios vacíos o ingresa valores fuera de formato",
          "intenta enviar el formulario o ejecutar la acción",
        ],
        then: [
          "el sistema impide continuar con la operación",
          "muestra mensajes de validación claros sin perder el contexto ingresado",
        ],
      },
      {
        title: `[Caso límite] ${baseTitle} ante reintentos o sesión expirada`,
        given: [
          `que el usuario tiene una sesión próxima a expirar o realiza intentos repetidos en ${productName}`,
        ],
        when: [
          `inicia el flujo de "${baseTitle}"`,
          "alcanza la condición límite o reintento consecutivo descrito en la regla de negocio",
        ],
        then: [
          "el sistema aplica la regla de seguridad o control de estado esperada",
          "notifica claramente el estado actual al usuario",
        ],
      },
    ];
  },
};
