const STORAGE_KEY =
  "myfinance-badge-rewards";


export function getClaimedBadgeRewards(): string[] {

  if(typeof window === "undefined") {
    return [];
  }


  const saved =
    localStorage.getItem(
      STORAGE_KEY
    );


  if(!saved) {
    return [];
  }


  try {

    return JSON.parse(saved);

  } catch {

    return [];

  }

}



export function hasClaimedBadgeReward(
  badgeId:string
) {

  const claimed =
    getClaimedBadgeRewards();


  return claimed.includes(
    badgeId
  );

}



export function claimBadgeReward(
  badgeId:string
) {

  const claimed =
    getClaimedBadgeRewards();


  if(
    claimed.includes(badgeId)
  ) {
    return false;
  }


  claimed.push(
    badgeId
  );


  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(claimed)
  );


  return true;

}