import type { PayloadRequest } from 'payload'
export const staff = ({ req }: { req: PayloadRequest }) => req.user?.collection === 'accounts'
export const privateAccess = {
  create: staff,
  read: staff,
  update: staff,
  delete: staff,
  readVersions: staff,
}
