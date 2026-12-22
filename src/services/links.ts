export const quickLinks = [
    { name: "Latest", path: "/" },
    { name: "Skins", path: "/skins" },
    { name: "Stickers", path: "/stickers" },
    { name: "Cases", path: "/crates" },
    { name: "Collectibles", path: "/collectibles" }
]

export const sites = [
    {
        name: "Counter-Strike Items",
        game: "Counter-Strike 2",
        url: "https://bymykel.com/counter-strike-items/",
        icon: `${import.meta.env.BASE_URL}favicon.svg`,
        current: true
    },
    {
        name: "Team Fortress Items",
        game: "Team Fortress 2",
        url: "https://bymykel.com/team-fortress-items/",
        icon: "https://bymykel.com/team-fortress-items/favicon.svg",
        current: false
    },
    {
        name: "Dota Items",
        game: "Dota 2",
        url: "https://bymykel.com/dota-items/",
        icon: "https://bymykel.com/dota-items/favicon.svg",
        current: false
    }
]

export const currentSite = sites.find((site) => site.current) ?? sites[0]
