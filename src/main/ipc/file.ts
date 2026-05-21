import { ipcMain, dialog } from 'electron'
import { readTextFile } from '../services/fileService'

export function registerFileIpc(): void {
  ipcMain.handle('select-file', async () => {
    // 打开文件选择器
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [
        {
          name: 'Text Files',
          extensions: ['txt']
        }
      ]
    })

    // 用户取消
    if (result.canceled) {
      return null
    }

    // 获取文件路径
    const filePath = result.filePaths[0]

    // 读取文件内容
    const content = readTextFile(filePath)

    return {
      filePath,
      content
    }
  })
}
