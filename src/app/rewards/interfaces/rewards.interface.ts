export type TipoBeneficio = {id:number; descripcion:string};
export type Accion = 'registrar-movimientos' | 'actualizar-puntos' | 'crear-periodo';

export type Orden = {
  ordenes: string; other2Total: number; businessVolumeTotal: number; orderID: number; customerID: number;
  orderStatusID: number; orderDate: string; currencyCode: string; orderTypeID: number;
  firstName: string; lastName: string; country: string;
};

export type Periodo = {
  periodos: string; nTipoBeneficio: number; tipoBenef: string; estadoBeneficio: number;
  ingresoBeneficioId: number; customerId: number; fechaInicio: string; fechaFin: string;
  acumuladoBeneficio: number; utilizadoBeneficio: number; actualBeneficio: number; regaloAcumulado: number;
  usuarioCreacion: string; fechaCreacion: string; nTopeCompra: number;
};

export type Movimiento = {
  movimientos: string; ingresoBeneficioId: number; orderId: number; customerId: number;
  puntosOrderId: number; puntosUtilizados: number; movimientosBeneficioId: number; fechaRegistro: string;
  tipoTransaccion: string; orderStatusId: number; nProcesado: number; usuarioCreacion: string;
  fechaCreacion: string; usuarioModificacion: string | null; fechaModificacion: string | null;accion:string;
};

export type ConsultaRewards = { Ordenes: Orden[]; Periodos: Periodo[]; Movimientos: Movimiento[] };

export type RegaloCanjeado = {
  descripcion: string; nCodDescuentos: number; orderID: number; itemID: number;
  itemCode: string | number; dFechaCreacion: string; vUsuarioCreacion: string;
};
export type PreviewRegalos = { regalos: RegaloCanjeado[]; puntosPeriodo: Periodo[] };

export type MovimientoPreview = { movimientos: Movimiento[]; resultado:string };



