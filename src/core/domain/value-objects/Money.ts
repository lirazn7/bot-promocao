export class Money {
  private readonly _value: number;

  private constructor(value: number) {
    this._value = value;
  }

  public get value(): number {
    return this._value;
  }

  // O padrão Factory (método estático create) garante que é impossível 
  // instanciar um "Dinheiro" com valor inválido.
  public static create(value: number): Money {
    if (value < 0) {
      throw new Error("O valor monetário não pode ser negativo.");
    }
    return new Money(value);
  }

  public get formatted(): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(this._value);
  }
}