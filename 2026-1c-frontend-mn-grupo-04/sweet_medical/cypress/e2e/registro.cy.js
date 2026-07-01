describe('registro de paciente', () => {
  it('registra un paciente nuevo y muestra su credencial con el plan elegido', () => {

    const sufijo = Cypress._.random(10000, 99999);
    const nombre = `Paciente QA ${sufijo}`;
    const nombreUsuario = `paciente.qa${sufijo}`;
    const dni = `${Cypress._.random(20000000, 45999999)}`;

    cy.visit('http://localhost:3001/');

    cy.contains('button', 'Regístrate aquí').click();

    cy.get('#reg-nombre').type(nombre);
    cy.get('#reg-nombreUsuario').type(nombreUsuario);
    cy.get('#reg-password').type('Password123!');
    cy.get('#reg-dni').type(dni);

    cy.get('#reg-plan option').should('have.length.greaterThan', 1);

    cy.get('#reg-plan option').eq(1).then(($opcion) => {
      const planNombre = $opcion.text();
      const planId = $opcion.val();

      cy.get('#reg-plan').select(planId);

      cy.contains('button', 'Registrarse').click();

      cy.url({ timeout: 10000 }).should('include', '/app');
      cy.contains('Mi plan').click();
      cy.url().should('include', '/app/mi-plan');

      cy.get('.credential-patient-name').should('contain', nombre);
      cy.get('.credential-plan-badge').should('contain', planNombre);
    });
  });
});