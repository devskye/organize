// Dinheiro sempre em centavos (inteiros)
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const money = (cents: number) => brl.format(cents / 100)
export const sum = (list: { amount: number }[]) => list.reduce((total, i) => total + i.amount, 0)
