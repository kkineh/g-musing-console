/// layout.tsx(서버)와 sidebar-state.tsx(클라이언트)가 함께 쓴다. "use client" 파일에서
/// 가져오면 서버에서는 문자열이 아니라 클라이언트 참조가 되므로 따로 둔다.
export const SIDEBAR_COOKIE = "sidebar-collapsed";
