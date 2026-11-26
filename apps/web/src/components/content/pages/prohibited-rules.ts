import { ListingConcern } from '@auctionhouse/domain'
import type { ItemRuleContent } from '../ItemRule'

export const PROHIBITED_RULE: Record<ListingConcern, ItemRuleContent> = {
  [ListingConcern.Weapons]: {
    name: 'Weapons',
    notAllowed:
      'Firearms, firearm parts and ammunition. Explosives and fireworks. Weapons whose sale is restricted, such as switchblades, brass knuckles and tasers.',
    allowed:
      'Kitchen knives, craft and woodworking tools, shaving razors, military surplus clothing and inert display collectibles.',
  },
  [ListingConcern.Drugs]: {
    name: 'Drugs and medicine',
    notAllowed:
      'Illegal drugs, cannabis and THC products, prescription medicine, and equipment sold for taking drugs.',
    allowed:
      'Hemp cord and fabric, scents, and products whose name only happens to contain a drug word.',
  },
  [ListingConcern.Counterfeit]: {
    name: 'Counterfeits',
    notAllowed:
      "Fakes and knock-offs that carry another brand's name or logo, or are described as passable for the real thing.",
    allowed:
      "Genuine branded items, and your own makes that carry no other brand's name or logo.",
  },
  [ListingConcern.IllicitSource]: {
    name: 'Stolen goods, accounts and forged documents',
    notAllowed:
      'Stolen goods, devices described as found and locked, items with serial numbers removed, account logins, and fake IDs, licences or certificates.',
    allowed:
      'Secondhand goods you own, including broken items that are honestly described.',
  },
  [ListingConcern.Wildlife]: {
    name: 'Protected wildlife',
    notAllowed:
      'Products from endangered or protected animals, such as real ivory, rhino horn, tortoiseshell and big-cat fur.',
    allowed:
      'Leather, wool, bone and horn from farm animals, and imitation materials such as faux fur, resin, acrylic and celluloid.',
  },
  [ListingConcern.Sexual]: {
    name: 'Sexual content and services',
    notAllowed:
      'Used intimate items sold for sexual purposes, sexual services, and explicit adult content.',
    allowed:
      'New lingerie, swimwear and clothing, and harness or leather items that are ordinary fashion.',
  },
  [ListingConcern.Hate]: {
    name: 'Hate',
    notAllowed:
      'Items sold to demean or intimidate people for their race, religion, sex or a similar trait.',
    allowed:
      'Historical, band, horror and other items that do not promote hatred.',
  },
  [ListingConcern.Unsafe]: {
    name: 'Recalled and unsafe goods',
    notAllowed:
      'Recalled products, and items with a dangerous defect that the buyer is not told about.',
    allowed:
      'Items honestly sold as they are, for parts or not working.',
  },
}

export const PROHIBITED_RULES: readonly ItemRuleContent[] =
  Object.values(PROHIBITED_RULE)
