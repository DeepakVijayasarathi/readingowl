import path from 'path'

// Point READINGOWL_DATA_DIR at a durable mounted volume in production.
// Local development and existing installs continue to use the repository data folder.
export const DATA_DIR = process.env.READINGOWL_DATA_DIR
  ? path.resolve(process.env.READINGOWL_DATA_DIR)
  : path.join(process.cwd(), 'data')
