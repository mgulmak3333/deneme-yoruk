import { headerSettings } from "./contents/headerSettings";
import { mainSettings } from "./contents/mainSettings";
import { takimlarSettings } from "./contents/takimlarSettings";
import { takimlarLogoSettings } from "./contents/takimlarLogoSettings";
import { hakkimizdaSettings } from "./contents/hakkimizdaSettings";
import { duyurularSettings } from "./contents/duyurularSettings";
import { sponsorlarSettings } from "./contents/sponsorlarSettings";
import { sponsorCardSettings } from "./contents/sponsorCardSettings";
import { footerSettings } from "./contents/footerSettings";

import { takimSablonSettings } from "./contents/takim_sablonSettings";
import { duyurularPageSettings } from "./contents/duyurularPageSettings";
import { galeriPageSettings } from "./contents/galeriPageSettings";


export const schemaTypes = [headerSettings, mainSettings, takimlarSettings, takimlarLogoSettings, hakkimizdaSettings, duyurularSettings, sponsorlarSettings, sponsorCardSettings, footerSettings, takimSablonSettings, duyurularPageSettings, galeriPageSettings];

export const schema = {
  types: schemaTypes,
};