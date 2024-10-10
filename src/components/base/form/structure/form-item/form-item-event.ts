export enum FormItemEvents {
  ErrorStatusChange = 'ErrorStatusChange',
}

export type FormItemEventRelation = {
  [FormItemEvents.ErrorStatusChange]: boolean;
};
