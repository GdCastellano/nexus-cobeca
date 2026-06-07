export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      acciones_caso: {
        Row: {
          caso_id: string | null
          created_at: string | null
          id: string
          payload: Json | null
          responsable: string
          resultado: string | null
          tipo_accion: string
        }
        Insert: {
          caso_id?: string | null
          created_at?: string | null
          id?: string
          payload?: Json | null
          responsable: string
          resultado?: string | null
          tipo_accion: string
        }
        Update: {
          caso_id?: string | null
          created_at?: string | null
          id?: string
          payload?: Json | null
          responsable?: string
          resultado?: string | null
          tipo_accion?: string
        }
        Relationships: [
          {
            foreignKeyName: "acciones_caso_caso_id_fkey"
            columns: ["caso_id"]
            isOneToOne: false
            referencedRelation: "casos_oraculo"
            referencedColumns: ["id"]
          },
        ]
      }
      casos_oraculo: {
        Row: {
          analisis_sentimiento: string
          canal_origen: string
          causas_raiz: string[]
          comentario_cierre: string | null
          created_at: string | null
          empleado_id: number | null
          estado: Database["public"]["Enums"]["estado_caso_enum"] | null
          fuente_manual_citada: string | null
          id: string
          pregunta_completa: string
          recomendacion_mejora: string | null
          respuesta_ia: string
          satisfaccion_cierre: number | null
          tiempo_respuesta_segundos: number | null
          topico_principal: string
        }
        Insert: {
          analisis_sentimiento: string
          canal_origen: string
          causas_raiz: string[]
          comentario_cierre?: string | null
          created_at?: string | null
          empleado_id?: number | null
          estado?: Database["public"]["Enums"]["estado_caso_enum"] | null
          fuente_manual_citada?: string | null
          id?: string
          pregunta_completa: string
          recomendacion_mejora?: string | null
          respuesta_ia: string
          satisfaccion_cierre?: number | null
          tiempo_respuesta_segundos?: number | null
          topico_principal: string
        }
        Update: {
          analisis_sentimiento?: string
          canal_origen?: string
          causas_raiz?: string[]
          comentario_cierre?: string | null
          created_at?: string | null
          empleado_id?: number | null
          estado?: Database["public"]["Enums"]["estado_caso_enum"] | null
          fuente_manual_citada?: string | null
          id?: string
          pregunta_completa?: string
          recomendacion_mejora?: string | null
          respuesta_ia?: string
          satisfaccion_cierre?: number | null
          tiempo_respuesta_segundos?: number | null
          topico_principal?: string
        }
        Relationships: [
          {
            foreignKeyName: "casos_oraculo_empleado_id_fkey"
            columns: ["empleado_id"]
            isOneToOne: false
            referencedRelation: "empleados"
            referencedColumns: ["id"]
          },
        ]
      }
      documentos_politica: {
        Row: {
          categoria: string
          contenido: string
          created_at: string | null
          embedding: string | null
          id: number
          seccion: string
          titulo: string
        }
        Insert: {
          categoria: string
          contenido: string
          created_at?: string | null
          embedding?: string | null
          id?: number
          seccion: string
          titulo: string
        }
        Update: {
          categoria?: string
          contenido?: string
          created_at?: string | null
          embedding?: string | null
          id?: number
          seccion?: string
          titulo?: string
        }
        Relationships: []
      }
      empleados: {
        Row: {
          antiguedad_meses: number
          correo: string
          created_at: string | null
          credenciales_sanitarias_al_dia: boolean | null
          dias_vacaciones_disponibles: number | null
          fecha_vencimiento_permiso: string | null
          id: number
          nombre: string
          riesgo_fuga: Database["public"]["Enums"]["riesgo_fuga_enum"] | null
          rol: Database["public"]["Enums"]["rol_empleado_enum"]
          salario: number
          satisfaccion_laboral: number | null
          score_fuga_predictivo: number | null
          sede: Database["public"]["Enums"]["tipo_sede_enum"]
          sucursal: string
          turno: string | null
        }
        Insert: {
          antiguedad_meses: number
          correo: string
          created_at?: string | null
          credenciales_sanitarias_al_dia?: boolean | null
          dias_vacaciones_disponibles?: number | null
          fecha_vencimiento_permiso?: string | null
          id?: number
          nombre: string
          riesgo_fuga?: Database["public"]["Enums"]["riesgo_fuga_enum"] | null
          rol: Database["public"]["Enums"]["rol_empleado_enum"]
          salario: number
          satisfaccion_laboral?: number | null
          score_fuga_predictivo?: number | null
          sede: Database["public"]["Enums"]["tipo_sede_enum"]
          sucursal?: string
          turno?: string | null
        }
        Update: {
          antiguedad_meses?: number
          correo?: string
          created_at?: string | null
          credenciales_sanitarias_al_dia?: boolean | null
          dias_vacaciones_disponibles?: number | null
          fecha_vencimiento_permiso?: string | null
          id?: number
          nombre?: string
          riesgo_fuga?: Database["public"]["Enums"]["riesgo_fuga_enum"] | null
          rol?: Database["public"]["Enums"]["rol_empleado_enum"]
          salario?: number
          satisfaccion_laboral?: number | null
          score_fuga_predictivo?: number | null
          sede?: Database["public"]["Enums"]["tipo_sede_enum"]
          sucursal?: string
          turno?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      v_cumplimiento_regentes: {
        Row: {
          al_dia: number | null
          por_vencer: number | null
          total: number | null
          vencidas: number | null
        }
        Relationships: []
      }
      v_heatmap_consultas: {
        Row: {
          consultas: number | null
          dia_semana: number | null
          turno: string | null
        }
        Relationships: []
      }
      v_kpis: {
        Row: {
          casos_abiertos: number | null
          csat_promedio: number | null
          riesgo_alto: number | null
          total_empleados: number | null
        }
        Relationships: []
      }
      v_tendencia_sentimiento: {
        Row: {
          casos: number | null
          dia: string | null
          indice_sentimiento: number | null
          sede: Database["public"]["Enums"]["tipo_sede_enum"] | null
        }
        Relationships: []
      }
      v_top_fricciones: {
        Row: {
          friccion: string | null
          total: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      estado_caso_enum:
        | "Nuevo"
        | "En Análisis"
        | "En Seguimiento"
        | "Resuelto"
        | "Verificado"
      riesgo_fuga_enum: "Bajo" | "Medio" | "Alto"
      rol_empleado_enum:
        | "Administrativo"
        | "Operador de Almacén"
        | "Farmacéutico Regente"
        | "Cajero"
      tipo_sede_enum: "Corporativo" | "Centro de Distribución" | "Farmacia SAAS"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      estado_caso_enum: [
        "Nuevo",
        "En Análisis",
        "En Seguimiento",
        "Resuelto",
        "Verificado",
      ],
      riesgo_fuga_enum: ["Bajo", "Medio", "Alto"],
      rol_empleado_enum: [
        "Administrativo",
        "Operador de Almacén",
        "Farmacéutico Regente",
        "Cajero",
      ],
      tipo_sede_enum: [
        "Corporativo",
        "Centro de Distribución",
        "Farmacia SAAS",
      ],
    },
  },
} as const

