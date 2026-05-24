export interface Artist {
  id: string
  name: string
  style: string
  description: string
  imageUrl: string
}

export const ARTISTS: Artist[] = [
  {
    id: "vangogh",
    name: "Van Gogh",
    style: "Post-Impressionism",
    description: "Swirling, emotive brushwork with vivid hues and electric energy.",
    imageUrl: "https://images.metmuseum.org/CRDImages/ep/original/DP-42549-001.jpg",
  },
  {
    id: "monet",
    name: "Monet",
    style: "Impressionism",
    description: "Soft dabs of color capturing fleeting light and atmosphere.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Claude_Monet_-_Water_Lilies_-_1906%2C_Ryerson.jpg/1280px-Claude_Monet_-_Water_Lilies_-_1906%2C_Ryerson.jpg",
  },
  {
    id: "picasso",
    name: "Picasso",
    style: "Cubism",
    description: "Fragmented forms seen from multiple angles simultaneously.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/en/4/4c/Les_Demoiselles_d%27Avignon.jpg",
  },
  {
    id: "hokusai",
    name: "Hokusai",
    style: "Ukiyo-e",
    description: "Bold outlines, flat colour, and sublime natural drama.",
    imageUrl: "https://images.metmuseum.org/CRDImages/as/original/DP149403.jpg",
  },
  {
    id: "inkwash",
    name: "Gong Xian",
    style: "Shuimo · Ink Wash",
    description: "Spare brushstrokes evoking mist, mountain, and silence.",
    imageUrl: "https://images.metmuseum.org/CRDImages/as/original/1981_4_1a.jpg",
  },
  {
    id: "klimt",
    name: "Klimt",
    style: "Art Nouveau",
    description: "Golden ornament, erotic symbolism, and mosaic patterning.",
    imageUrl: "https://images.metmuseum.org/CRDImages/ep/original/DP243354.jpg",
  },
  {
    id: "vermeer",
    name: "Vermeer",
    style: "Dutch Golden Age",
    description: "Luminous domestic light and exquisite textural detail.",
    imageUrl: "https://images.metmuseum.org/CRDImages/ep/original/DP353257.jpg",
  },
  {
    id: "cezanne",
    name: "Cézanne",
    style: "Post-Impressionism",
    description: "Geometric planes of colour bridging nature and abstraction.",
    imageUrl: "https://images.metmuseum.org/CRDImages/ep/original/DP231550.jpg",
  },
]
