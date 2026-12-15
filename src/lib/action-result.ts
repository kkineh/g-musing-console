/// 서버 액션이 화면에 돌려주는 결과. message는 토스트에 그대로 나간다.
export type ActionResult = { ok: boolean; message: string };

export const done = (message: string): ActionResult => ({ ok: true, message });
export const fail = (message: string): ActionResult => ({ ok: false, message });
