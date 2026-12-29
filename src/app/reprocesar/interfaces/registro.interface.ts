export interface RegistroReproceso {
  anoAprobacionRes: number;
  fechaExpedicion: string;
  fechaVencimiento: string;
  numAprobacionRes: string;
  orderid: number;
  fechalmpresion: string;
  prefijo: string;
  numFactura: number;
  customerID: number;
  firstName: string;
  lastName: string;
  xmlRetornoDIAN: string;
  xmlRetornoSAP: string;
  address1: string;
  address2: string;
  address3: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}


export interface ResultadoProceso {
  procesados: number;
  duplicados: number;
  errores: number;
}

export interface Usuario {
  id: string;
  nombre: string;
  roles: string[];
}
