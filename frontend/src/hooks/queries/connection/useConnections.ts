import { useMemberData } from '../useMemberData';

export const useConnections = () => useMemberData((s) => s.connections);
