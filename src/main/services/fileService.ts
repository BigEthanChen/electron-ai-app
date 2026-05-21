import fs from 'fs'

export function readTextFile(filePath: string): string {
  return fs.readFileSync(filePath, 'utf-8')
}
