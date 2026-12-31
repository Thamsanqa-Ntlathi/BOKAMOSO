import type { TvetCollegeOffering } from '@/types'
import { decodeTvetPart, type TvetCompactPart } from './decode'
import part1 from './part-01'
import part2 from './part-02'
import part3 from './part-03'
import part4 from './part-04'
import part5 from './part-05'
import part6 from './part-06'
import part7 from './part-07'
import part8 from './part-08'
import part9 from './part-09'
import part10 from './part-10'
import part11 from './part-11'

const parts: TvetCompactPart[] = [part1, part2, part3, part4, part5, part6, part7, part8, part9, part10, part11]

const offsets = [0, 276, 583, 894, 1195, 1466, 1741, 2018, 2294, 2576, 2730]

export const TVET_ADDITIONAL_OFFERINGS: TvetCollegeOffering[] = parts.flatMap((part, index) => decodeTvetPart(part, offsets[index]))
