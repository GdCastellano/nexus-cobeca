import { describe, it, expect } from "vitest";
import { classifyIntent } from "./intent";

describe("classifyIntent — router híbrido", () => {
  it("rutea datos personales a SQL", () => {
    expect(classifyIntent("¿cuántos días de vacaciones tengo?").tipo).toBe("dato_personal");
    expect(classifyIntent("cuál es mi salario este mes").tipo).toBe("dato_personal");
    expect(classifyIntent("¿cuándo vence mi credencial?").tipo).toBe("dato_personal");
  });

  it("detecta el campo correcto para la consulta SQL", () => {
    expect(classifyIntent("cuántos días de vacaciones tengo").campo).toBe("dias_vacaciones_disponibles");
    expect(classifyIntent("mi salario").campo).toBe("salario");
  });

  it("rutea normativa a RAG", () => {
    expect(classifyIntent("¿cuál es el protocolo de cadena de frío?").tipo).toBe("politica");
    expect(classifyIntent("cómo manejo medicamentos controlados").tipo).toBe("politica");
  });

  it("default a general", () => {
    expect(classifyIntent("hola").tipo).toBe("general");
  });
});
