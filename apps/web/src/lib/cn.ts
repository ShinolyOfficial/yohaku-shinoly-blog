import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** cn(clsxm) 与源仓库同名工具：clsx 合并 + tailwind-merge 去冲突。 */
export const clsxm = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

export const cn = clsxm
