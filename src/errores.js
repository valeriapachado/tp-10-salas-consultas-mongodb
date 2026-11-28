class ErrorEntrada extends Error {
  constructor(mensaje) {
    super(mensaje);
    this.name = "ErrorEntrada";
  }
}

module.exports = {
  ErrorEntrada,
};
