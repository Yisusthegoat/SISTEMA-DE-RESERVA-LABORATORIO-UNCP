# Convenciones del proyecto

- Mantener frontend y backend como aplicaciones independientes y evitar repositorios anidados.
- Usar TypeScript estricto, nombres técnicos en inglés y textos visibles en español. Evitar `any`, duplicación y dependencias sin uso.
- Agrupar las funcionalidades del frontend por módulo; compartir componentes de interfaz, cliente HTTP y tokens de diseño. Separar presentación y lógica de aplicación.
- Organizar cada módulo backend con rutas, controladores, servicios, validadores y repositorios cuando se necesiten. Los controladores no contienen reglas de negocio ni consultas complejas.
- Validar variables y entradas en los límites de la aplicación; centralizar errores y no exponer detalles sensibles. Autenticar y autorizar en el servidor: ocultar menús no proporciona seguridad.
- No versionar secretos ni `.env` reales; conservar ejemplos y archivos de bloqueo. No alterar recursos Docker ajenos.
- Mantener accesibilidad, navegación por teclado, contraste y diseño adaptable. Reutilizar componentes y variables visuales; emplear Lucide y los colores y dimensiones definidos en los estilos.
- Centralizar tokens visuales en `frontend/src/tokens.css`. Los diálogos deben usar el elemento modal nativo, tener nombre accesible y restaurar el foco al cerrarse.
- Incorporar pruebas apropiadas y ejecutar lint y build de las aplicaciones afectadas. Documentar comandos y decisiones en README.md.
- No implementar autenticación ficticia ni presentar datos de demostración como reales. No crear modelos de negocio sin una decisión explícita de diseño.
- Verificar permisos actuales y estado del usuario en cada solicitud; proteger las operaciones de roles frente a escalamiento y al último administrador. Los módulos futuros deben imponer la propiedad de cada recurso en el servidor.
- Conservar la rotación y revocación de sesiones, cookies seguras y comprobación de origen en rutas que emplean cookies. No registrar ni devolver contraseñas, hashes o tokens de sesión.
- Ejecutar pruebas destructivas exclusivamente en una base aislada; nunca usar `migrate reset` ni eliminar volúmenes de desarrollo.
