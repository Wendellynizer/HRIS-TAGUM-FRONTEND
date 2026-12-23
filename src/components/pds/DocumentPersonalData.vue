<template>
  <div id="contentPersonalData" class="floyd row justify-start items-start q-pa-sm">
    <div class="col-12 row q-px-md" style="aspect-ratio: 1/1.52">
      <!-- region PAGE 1 -->
      <div class="col-12 row no-wrap text-weight-bold q-pt-none">
        <div class="col-2 column no-wrap text-italic" style="line-height: 1.1em">
          <div>CS Form No. 212</div>
          <div>Revised 2026</div>
        </div>

        <div class="col-grow row no-wrap flex-center text-center" style="font-size: x-large">
          PERSONAL DATA SHEET
        </div>

        <div class="col-2" />
      </div>

      <div class="col-12 column no-wrap">
        <div class="col ellipsis text-weight-bold text-italic" style="font-size: 0.97em">
          WARNING: Any misrepresentation made in the Personal Data Sheet and the Work Experience
          Sheet shall cause the filing of administrative/criminal case/s against the person
          concerned.
        </div>
        <div class="col text-weight-bold text-italic">
          READ THE ATTACHED GUIDE TO FILLING OUT THE PERSONAL DATA SHEET (PDS) BEFORE ACCOMPLISHING
          THE PDS FORM.
        </div>
        <div class="col row no-wrap">
          <div class="col-shrink">Tick appropriate boxes (</div>
          <div class="col-shrink">
            <q-icon name="img:/f/check_box_outline_blank_24dp.png" />
          </div>
          <div class="col-shrink">
            ) and use separate sheet if necessary. Indicate N/A if not applicable.
          </div>
          <div class="col-shrink text-weight-bold q-pr-xs">DO NOT ABBREVIATE</div>
          <!-- <div class="col-shrink border-black bg-grey-6 q-px-xs">
            1. CS ID No.
          </div>
          <div
            class="col-grow border-black q-px-xs text-right"
            style="font-size: xx-small"
          >
            (Do not fill up. For CSC use only)
          </div> -->
        </div>
      </div>

      <q-separator class="col-12 bg-black q-pt-xs" />

      <div
        class="col-12 bg-grey-6 border-black text-weight-bold text-italic q-pl-xs"
        style="font-size: small"
      >
        I. PERSONAL INFORMATION
      </div>
      <!-- Restructured NAME section to match DATE OF BIRTH style -->
      <div class="col-12 row no-wrap">
        <!-- Label column with numbering -->
        <div class="row no-wrap items-start content-start border-black bg-grey-5 label-max-width">
          <div class="col-2 column no-wrap q-px-sm" style="min-width: 30px">
            <div class="col-shrink label-max-height row items-center text-right">1.</div>
            <div class="col-shrink label-max-height row items-center text-right">2.</div>
            <div class="col-shrink label-max-height row items-center text-right"></div>
          </div>
          <div class="col-grow column no-wrap">
            <div class="col-shrink label-max-height row items-center text-left">SURNAME</div>
            <div class="col-shrink label-max-height row items-center text-left">FIRST NAME</div>
            <div class="col-shrink label-max-height row items-center text-left">MIDDLE NAME</div>
          </div>
        </div>

        <!-- Data column with values -->
        <div class="col-grow column no-wrap border-black">
          <div
            class="col-shrink label-max-height f-field q-pl-sm text-uppercase"
            style="display: flex; align-items: center; border-bottom: thin solid black"
          >
            {{ parsedSurname.surname }}
          </div>
          <!-- First child_name and Extension in one row -->
          <div
            class="col-shrink row no-wrap label-max-height"
            style="border-bottom: thin solid black"
          >
            <div
              class="col-6 f-field q-pl-sm text-uppercase"
              style="display: flex; align-items: center"
            >
              {{ user?.firstname }}
            </div>
            <div class="col-6 row no-wrap">
              <div
                class="col-6 bg-grey-5"
                style="
                  display: flex;
                  align-items: center;
                  font-size: xx-small;
                  padding-left: 4px;
                  border-right: 1px solid black;
                  border-left: 1px solid black;
                "
              >
                <span>NAME EXTENSION (JR, SR)</span>
              </div>
              <div
                class="col-6"
                style="display: flex; align-items: center; font-size: xx-small; padding-left: 4px"
              >
                <span class="text-uppercase">{{
                  user?.name_ext || parsedSurname.ext || 'N/A'
                }}</span>
              </div>
            </div>
          </div>
          <div
            class="col-shrink label-max-height f-field q-pl-sm text-uppercase"
            style="display: flex; align-items: center"
          >
            {{ user?.middlename }}
          </div>
        </div>
      </div>
      <!-- endregion COLUMN 2 -->

      <div class="col-12 row">
        <div class="col-5 row">
          <div class="col-grow column no-wrap">
            <div class="col-shrink row no-wrap label-max-height">
              <div
                class="row no-wrap items-start content-start border-black bg-grey-5 label-max-width"
              >
                <div class="col-shrink text-right q-pl-sm">3.</div>
                <div
                  class="col-grow column no-wrap text-left q-pl-sm"
                  style="padding-top: 0.3em; line-height: 0.8em"
                >
                  <div>DATE OF BIRTH</div>
                  <div>(dd/mm/yyyy)</div>
                </div>
              </div>
              <div class="col-grow border-black f-field q-pl-sm">
                {{ createDate(user?.birthdate).str }}
              </div>
            </div>
            <!-- COLUMN 3 -->

            <div class="col-grow row no-wrap">
              <div
                class="row no-wrap items-start content-start border-black bg-grey-5 label-max-width"
              >
                <div class="col-shrink text-right q-pl-sm">4.</div>
                <div class="col-grow text-left q-pl-sm">PLACE OF BIRTH</div>
              </div>
              <div
                class="col column no-wrap border-black q-pl-sm text-uppercase"
                style="padding-top: 0.3em; line-height: 0.8em"
              >
                <div>{{ user?.birth_place }}</div>
              </div>
            </div>
            <!-- COLUMN 4 -->

            <div class="col-shrink row no-wrap label-max-height">
              <div
                class="row no-wrap items-start content-start border-black bg-grey-5 label-max-width"
              >
                <div class="col-shrink text-right q-pl-sm">5.</div>
                <div class="col-grow text-left q-pl-sm">SEX AT BIRTH</div>
              </div>
              <div class="col-grow border-black row no-wrap items-start q-pl-sm">
                <q-checkbox
                  class="col"
                  size="sm"
                  color="black"
                  label="Male"
                  dense
                  checked-icon="img:/f/check_box_24dp.png"
                  unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
                  :model-value="user?.sex === 'MALE'"
                />
                <q-checkbox
                  class="col"
                  size="sm"
                  color="black"
                  label="Female"
                  dense
                  checked-icon="img:/f/check_box_24dp.png"
                  unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
                  :model-value="user?.sex !== 'MALE'"
                />
              </div>
            </div>
            <!-- COLUMN 5 -->
          </div>
        </div>
        <!-- COLUMNS 3, 4, 5 -->
        <div class="col-7 row">
          <div
            class="col-5 column no-wrap justify-between bg-grey-5 border-black"
            style="min-width: 180px"
          >
            <div class="row no-wrap bg-grey-5 q-pt-none">
              <div class="col-shrink text-right q-pl-sm">16.</div>
              <div class="col-grow text-left q-pl-sm">CITIZENSHIP</div>
            </div>
            <div class="q-mx-md q-pb-xs text-center f-multiline">
              If holder of dual citizenship,<br />please indicate the details.
            </div>
          </div>
          <div class="col column no-wrap border-black">
            <div class="col-shrink row q-pl-xs">
              <div class="col-12 row no-wrap">
                <q-checkbox
                  class="col-3"
                  size="sm"
                  color="black"
                  checked-icon="img:/f/check_box_24dp.png"
                  unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
                  dense
                  :model-value="user?.citizenship === 'FILIPINO'"
                  label="Filipino"
                />
                <q-checkbox
                  class="col"
                  size="sm"
                  color="black"
                  checked-icon="img:/f/check_box_24dp.png"
                  unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
                  dense
                  :model-value="user?.citizenship !== 'FILIPINO'"
                  label="Dual Citizenship"
                />
              </div>
              <div class="col-12 row no-wrap reverse">
                <!-- TODO: implement proper data binding -->
                <q-checkbox
                  class="col-5"
                  size="sm"
                  color="black"
                  checked-icon="img:/f/check_box_24dp.png"
                  unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
                  dense
                  :model-value="
                    user?.citizenship !== 'FILIPINO' && !!user?.personal_addt.citizenship_status
                  "
                  label="by naturalization"
                />
                <q-checkbox
                  class="col-4"
                  size="sm"
                  color="black"
                  checked-icon="img:/f/check_box_24dp.png"
                  unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
                  dense
                  :model-value="
                    user?.citizenship !== 'FILIPINO' && !user?.personal_addt.citizenship_status
                  "
                  label="by birth"
                />
              </div>
            </div>
            <div class="col-shrink q-pl-sm q-py-xs">Pls. indicate country:</div>
            <div class="col-grow border-black q-pl-sm label-max-height text-uppercase">
              {{
                user?.personal_addt.birth_country === '0'
                  ? 'N/A'
                  : user?.personal_addt.birth_country
              }}
            </div>
          </div>
        </div>
        <!-- COLUMN 16 -->

        <div class="col-12" />

        <div class="col-5 row">
          <div class="col-grow column no-wrap">
            <div class="col row no-wrap">
              <div class="row no-wrap border-black bg-grey-5 label-max-width">
                <div class="col-shrink text-right q-pl-sm">6.</div>
                <div class="col-grow text-left q-pl-sm">CIVIL STATUS</div>
              </div>
              <div class="col-grow row no-wrap border-black q-pl-sm q-py-none">
                <div class="col column no-wrap">
                  <q-checkbox
                    size="sm"
                    color="black"
                    checked-icon="img:/f/check_box_24dp.png"
                    unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
                    dense
                    v-for="n in ['Single', 'Widowed', 'Other/s:']"
                    :label="n"
                    :key="`civilLabel1-${n}`"
                    :model-value="user?.civil_status === n.toUpperCase()"
                  />
                </div>
                <div class="col column no-wrap">
                  <q-checkbox
                    size="sm"
                    color="black"
                    checked-icon="img:/f/check_box_24dp.png"
                    unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
                    dense
                    v-for="n in ['Married', 'Separated']"
                    :label="n"
                    :key="`civilLabel2-${n}`"
                    :model-value="user?.civil_status === n.toUpperCase()"
                  />
                </div>
              </div>
            </div>
            <!-- COLUMN 6 -->

            <div class="col-shrink row no-wrap">
              <div
                class="row no-wrap border-black bg-grey-5 label-max-width q-pt-none items-center"
              >
                <div class="col-shrink text-right q-pl-sm">7.</div>
                <div class="col-grow text-left q-pl-sm">HEIGHT (m)</div>
              </div>
              <div
                class="col-grow row items-center border-black f-field q-pt-none q-pl-sm label-max-height"
              >
                {{ parseFloat(user?.heights)?.toFixed(2) }}
              </div>
            </div>
            <!-- COLUMN 7 -->

            <div class="col-shrink row no-wrap">
              <div
                class="row no-wrap border-black bg-grey-5 label-max-width q-pt-none items-center"
              >
                <div class="col-shrink text-right q-pl-sm">8.</div>
                <div class="col-grow text-left q-pl-sm">WEIGHT (kg)</div>
              </div>
              <div
                class="col-grow row items-center border-black f-field q-pt-none q-pl-sm label-max-height"
              >
                {{ parseFloat(user?.weights)?.toFixed(2) }}
              </div>
            </div>
            <!-- COLUMN 8 -->
          </div>
        </div>
        <!-- COLUMNS 6, 7, 8 -->
        <div class="col-7 row no-wrap">
          <!-- Label column -->
          <div class="col-3 column no-wrap bg-grey-5 border-black label-max-width">
            <div class="col row no-wrap bg-grey-5 q-pt-xs">
              <div class="col-shrink text-right q-pl-sm">17.</div>
              <div class="col-grow text-left q-pl-sm">RESIDENTIAL ADDRESS</div>
            </div>
            <!-- Add empty spacer rows to match the left side -->
            <div class="col" style="min-height: 26px"></div>
            <div class="col" style="min-height: 26px"></div>
            <div class="col q-mx-md text-center">ZIP CODE</div>
          </div>

          <!-- Data column - Each field should be a row with fixed height -->
          <div class="col-grow column no-wrap">
            <!-- Row 1: House/Street (matches Civil Status height) -->
            <div class="col-shrink border-black column no-wrap justify-end label-max-height">
              <div class="col row no-wrap justify-around items-end text-uppercase">
                <span class="col-6 text-center f-multiline">{{ user?.personal_addt.rhouse }}</span>
                <span class="col-6 text-center f-multiline">{{ user?.personal_addt.rstreet }}</span>
              </div>
              <div
                class="col-shrink row no-wrap justify-around text-italic"
                style="border-top: 0.1rem solid gray; line-height: 0.8em"
              >
                <span class="col-6 text-center">House/Block/Lot No.</span>
                <span class="col-6 text-center">Street</span>
              </div>
            </div>

            <!-- Row 2: Subdivision/Barangay (matches Height row) -->
            <div class="col-shrink border-black column no-wrap justify-end label-max-height">
              <div class="col row no-wrap justify-around items-end text-uppercase">
                <span class="col-6 text-center f-multiline">{{
                  user?.personal_addt.rsubdivision
                }}</span>
                <span class="col-6 text-center f-multiline">{{
                  user?.personal_addt.rbarangay
                }}</span>
              </div>
              <div
                class="col-shrink row no-wrap justify-around text-italic"
                style="border-top: 0.1rem solid gray; line-height: 0.8em"
              >
                <span class="col-6 text-center">Subdivision/Village</span>
                <span class="col-6 text-center">Barangay</span>
              </div>
            </div>

            <!-- Row 3: City/Province (matches Weight row) -->
            <div class="col-shrink border-black column no-wrap justify-end label-max-height">
              <div class="col row no-wrap justify-around items-end text-uppercase">
                <span class="col-6 text-center f-multiline">{{ user?.personal_addt.rcity }}</span>
                <span class="col-6 text-center f-multiline">{{
                  user?.personal_addt.rprovince
                }}</span>
              </div>
              <div
                class="col-shrink row no-wrap justify-around text-italic"
                style="border-top: 0.1rem solid gray; line-height: 0.8em"
              >
                <span class="col-6 text-center">City/Municipality</span>
                <span class="col-6 text-center">Province</span>
              </div>
            </div>

            <!-- Row 4: ZIP Code (matches the bottom of both sides) -->
            <div class="col border-black text-center q-pl-sm q-pt-sm" style="height: 30px">
              {{ user?.personal_addt.pzip }}
            </div>
          </div>
        </div>
        <!-- COLUMN 17 -->

        <div class="col-5 row">
          <div class="col-grow column">
            <div class="col row no-wrap label-max-height">
              <div
                class="row no-wrap items-center border-black bg-grey-5 label-max-width q-pt-none"
              >
                <div class="col-shrink text-right q-pl-sm">9.</div>
                <div class="col-grow text-left q-pl-sm">BLOOD TYPE</div>
              </div>
              <div class="col row items-center border-black q-pl-sm f-field text-uppercase">
                {{ user?.blood_type }}
              </div>
            </div>
            <!-- COLUMN 9 -->

            <div class="col row no-wrap label-max-height">
              <div
                class="row no-wrap items-center border-black bg-grey-5 label-max-width q-pt-none"
              >
                <div class="col-shrink text-right q-pl-sm">10.</div>
                <div class="col-grow text-left q-pl-sm">UMID ID NO.</div>
              </div>
              <div class="col row items-center border-black q-pl-sm f-field">
                {{ !user?.gsis_no ? 'N/A' : user?.gsis_no }}
              </div>
            </div>
            <!-- COLUMN 10 -->

            <div class="col row no-wrap label-max-height">
              <div
                class="row no-wrap items-center border-black bg-grey-5 label-max-width q-pt-none"
              >
                <div class="col-shrink text-right q-pl-sm">11.</div>
                <div class="col-grow text-left q-pl-sm">PAG-IBIG ID NO.</div>
              </div>
              <div class="col row items-center border-black q-pl-sm f-field">
                {{ !user?.pagibig_no ? 'N/A' : user?.pagibig_no }}
              </div>
            </div>
            <!-- COLUMN 11 -->

            <div class="col row no-wrap label-max-height">
              <div
                class="row no-wrap items-center border-black bg-grey-5 label-max-width q-pt-none"
              >
                <div class="col-shrink text-right q-pl-sm">12.</div>
                <div class="col-grow text-left q-pl-sm">PHILHEALTH ID NO.</div>
              </div>
              <div class="col row items-center border-black q-pl-sm f-field">
                {{ !user?.phealth_no ? 'N/A' : user?.phealth_no }}
              </div>
            </div>
            <!-- COLUMN 12 -->
          </div>
        </div>
        <!-- COLUMNS 9, 10, 11, 12 -->
        <div class="col-7 row no-wrap">
          <div class="col-3 column no-wrap bg-grey-5 border-black label-max-width">
            <div class="col row no-wrap bg-grey-5 q-pt-xs">
              <div class="col-shrink text-right q-pl-sm">18.</div>
              <div class="col-grow text-left q-pl-sm">PERMANENT ADDRESS</div>
            </div>
            <div class="col" style="min-height: 26px"></div>
            <div class="col" style="min-height: 26px"></div>
            <div class="col q-mx-md q text-center">ZIP CODE</div>
          </div>

          <div class="col-grow column no-wrap">
            <!-- Same structure as above but using user["Phouse"], user["Pstreet"], etc. -->
            <div class="col-shrink border-black column no-wrap justify-end label-max-height">
              <div class="col row no-wrap justify-around items-end text-uppercase">
                <span class="col-6 text-center f-multiline">{{ user?.personal_addt.phouse }}</span>
                <span class="col-6 text-center f-multiline">{{ user?.personal_addt.pstreet }}</span>
              </div>
              <div
                class="col-shrink row no-wrap justify-around text-italic"
                style="border-top: 0.1rem solid gray; line-height: 0.8em"
              >
                <span class="col-6 text-center">House/Block/Lot No.</span>
                <span class="col-6 text-center">Street</span>
              </div>
            </div>
            <div class="col-shrink border-black column no-wrap justify-end label-max-height">
              <div class="col row no-wrap justify-around items-end text-uppercase">
                <span class="col-6 text-center f-multiline">{{
                  user?.personal_addt.psubdivision
                }}</span>
                <span class="col-6 text-center f-multiline">{{
                  user?.personal_addt.pbarangay
                }}</span>
              </div>
              <div
                class="col-shrink row no-wrap justify-around text-italic"
                style="border-top: 0.1rem solid gray; line-height: 0.8em"
              >
                <span class="col-6 text-center">Subdivision/Village</span>
                <span class="col-6 text-center">Barangay</span>
              </div>
            </div>
            <div class="col-shrink border-black column no-wrap justify-end label-max-height">
              <div class="col row no-wrap justify-around items-end text-uppercase">
                <span class="col-6 text-center f-multiline">{{ user?.personal_addt.pcity }}</span>
                <span class="col-6 text-center f-multiline">{{
                  user?.personal_addt.pprovince
                }}</span>
              </div>
              <div
                class="col-shrink row no-wrap justify-around text-italic"
                style="border-top: 0.1rem solid gray; line-height: 0.8em"
              >
                <span class="col-6 text-center">City/Municipality</span>
                <span class="col-6 text-center">Province</span>
              </div>
            </div>
            <div class="col border-black text-center q-py-sm q-pl-sm label-max-height">
              {{ user?.personal_addt.pzip }}
            </div>
          </div>
        </div>
        <!-- COLUMN 18 -->

        <div class="col-5 row">
          <div class="col-12 row no-wrap">
            <div
              class="row no-wrap border-black bg-grey-5 label-max-width items-center label-max-height"
            >
              <div class="col-shrink text-right q-pl-sm">13.</div>
              <div class="col-grow text-left q-pl-sm">PhilSys Card Number (PCN):</div>
            </div>
            <div class="col-grow column no-wrap justify-center border-black q-pl-sm f-field">
              {{ !user?.philsys_no ? 'N/A' : user?.philsys_no }}
            </div>
          </div>
          <!-- COLUMN 13 -->

          <div class="col-12 row no-wrap">
            <div
              class="row no-wrap border-black bg-grey-5 label-max-width items-center label-max-height"
            >
              <div class="col-shrink text-right q-pl-sm">14.</div>
              <div class="col-grow text-left q-pl-sm">TIN NO.</div>
            </div>
            <div class="col-grow column no-wrap justify-center border-black q-pl-sm f-field">
              {{ !user?.tin_no ? 'N/A' : user?.tin_no }}
            </div>
          </div>
          <!-- COLUMN 14 -->

          <div class="col-12 row no-wrap">
            <div
              class="row no-wrap border-black bg-grey-5 label-max-width items-center label-max-height"
            >
              <div class="col-shrink text-right q-pl-sm">15.</div>
              <div class="col-grow text-left q-pl-sm">AGENCY EMPLOYEE NO.</div>
            </div>
            <div class="col-grow column no-wrap justify-center border-black q-pl-sm f-field">
              {{ !user?.control_no ? 'N/A' : user?.control_no }}
            </div>
          </div>
          <!-- COLUMN 15 -->
        </div>
        <!-- COLUMNS 13, 14, 15 -->
        <div class="col-7 row">
          <div class="col-12 row no-wrap">
            <div
              class="row no-wrap border-black bg-grey-5 label-max-width items-center label-max-height"
            >
              <div class="col-shrink text-right q-pl-sm">19.</div>
              <div class="col-grow text-left q-pl-sm">TELEPHONE NO.</div>
            </div>
            <div class="col column no-wrap justify-center border-black text-center q-pl-sm f-field">
              {{ !user?.tel_no ? 'N/A' : user?.tel_no }}
            </div>
          </div>
          <!-- COLUMN 19 -->

          <div class="col-12 row no-wrap">
            <div
              class="row no-wrap border-black bg-grey-5 label-max-width items-center label-max-height"
            >
              <div class="col-shrink text-right q-pl-sm">20.</div>
              <div class="col-grow text-left q-pl-sm">MOBILE NO.</div>
            </div>
            <div class="col column no-wrap justify-center border-black text-center q-pl-sm f-field">
              {{ !user?.personal_addt.mobile_no ? 'N/A' : user?.personal_addt.mobile_no }}
            </div>
          </div>
          <!-- COLUMN 20 -->

          <div class="col-12 row no-wrap">
            <div
              class="row no-wrap border-black bg-grey-5 label-max-width items-center label-max-height"
            >
              <div class="col-shrink text-right q-pl-sm">21.</div>
              <div class="col-grow text-left q-pl-sm">E-MAIL ADDRESS (if any)</div>
            </div>
            <div class="col column no-wrap justify-center border-black text-center q-pl-sm f-field">
              {{ !user?.personal_addt.email_add ? 'N/A' : user?.personal_addt.email_add }}
            </div>
          </div>
          <!-- COLUMN 21 -->
        </div>
        <!-- COLUMNS 19, 20, 21 -->

        <div
          class="col-12 bg-grey-6 border-black text-weight-bold text-italic q-pl-xs"
          style="font-size: small"
        >
          II. FAMILY BACKGROUND
        </div>

        <div class="col-7 row">
          <!-- region COLUMN 22 -->
          <div class="row no-wrap border-black label-max-width">
            <div class="col-shrink bg-grey-5 text-right q-pl-sm row no-wrap items-start">
              <div class="col-shrink row no-wrap items-center q-pr-sm label-max-height">22.</div>
            </div>
            <div class="col-grow column no-wrap bg-grey-5">
              <div
                v-for="n in ['SPOUSE\'S SURNAME', 'FIRST NAME', 'MIDDLE NAME']"
                :key="`spouseLabel${n}`"
                class="text-left row no-wrap items-center label-max-height"
              >
                {{ n }}
              </div>
            </div>
          </div>
          <div class="col row">
            <div
              class="col-12 row no-wrap items-center border-black label-max-height f-field q-pl-sm text-uppercase"
            >
              {{ user?.spouse_surname }}
            </div>
            <!-- Spouse First child_name and Extension in one row -->
            <div class="col-12 row no-wrap label-max-height">
              <!-- First child_name -->
              <div
                class="col-grow row no-wrap items-center border-black f-field q-pl-sm text-uppercase"
              >
                {{ user?.personal_addt.spouse_firstname }}
              </div>

              <!-- Extension - two columns inside -->
              <div class="col-shrink row no-wrap" style="min-width: 120px">
                <!-- Label - gray -->
                <div
                  class="col-6 bg-grey-5 border-black"
                  style="
                    display: flex;
                    align-items: center;

                    padding: 0 4px;
                  "
                >
                  <span style="font-size: 5px">NAME EXTENSION (JR, SR)</span>
                </div>
                <!-- Value - white -->
                <div
                  class="col-6 border-black"
                  style="display: flex; align-items: center; font-size: xx-small; padding: 0 4px"
                >
                  <span class="text-uppercase">
                    {{ user?.sex !== 'MALE' ? (user?.spouse_name_ext ?? 'N/A') : 'N/A' }}
                  </span>
                </div>
              </div>
            </div>
            <div
              class="col-12 row no-wrap items-center border-black label-max-height f-field q-pl-sm text-uppercase"
            >
              {{ user?.personal_addt.spouse_middlename }}
            </div>
          </div>

          <div class="col-12 row no-wrap">
            <div class="row no-wrap items-center border-black bg-grey-5 label-max-width q-py-none">
              <div class="col-shrink q-pl-sm" />
              <div class="col-grow text-left q-pl-sm">OCCUPATION</div>
            </div>
            <div
              class="col row no-wrap items-center border-black q-pl-sm f-field text-uppercase label-max-height"
            >
              {{ !user?.occupation ? 'N/A' : user?.occupation }}
            </div>
          </div>

          <div class="col-12 row no-wrap">
            <div class="row no-wrap items-center border-black bg-grey-5 label-max-width q-py-none">
              <div class="col-shrink text-right q-pl-sm" />
              <div class="col-grow text-left q-pl-sm">EMPLOYER/BUSINESS NAME</div>
            </div>
            <div
              class="col row no-wrap items-center border-black q-pl-sm f-field text-uppercase label-max-height"
            >
              {{
                !user?.occupation
                  ? 'N/A'
                  : !user?.personal_addt.spouse_employer
                    ? 'N/A'
                    : user?.personal_addt.spouse_employer
              }}
            </div>
          </div>

          <div class="col-12 row no-wrap">
            <div class="row no-wrap items-center border-black bg-grey-5 label-max-width">
              <div class="col-shrink text-right q-pl-sm" />
              <div class="col-grow text-left q-pl-sm">BUSINESS ADDRESS</div>
            </div>
            <div
              class="col row no-wrap items-center border-black q-pl-sm f-field text-uppercase label-max-height"
            >
              {{
                !user?.occupation
                  ? 'N/A'
                  : !user?.personal_addt.spouse_employer_address
                    ? 'N/A'
                    : user?.personal_addt.spouse_employer_address
              }}
            </div>
          </div>

          <div class="col-12 row no-wrap">
            <div class="row no-wrap items-center border-black bg-grey-5 label-max-width">
              <div class="col-shrink text-right q-pl-sm" />
              <div class="col-grow text-left q-pl-sm">TELEPHONE NO.</div>
            </div>
            <div
              class="col row no-wrap items-center border-black q-pl-sm f-field text-uppercase label-max-height"
            >
              {{
                !user?.occupation
                  ? 'N/A'
                  : !user?.personal_addt.spouse_telephone_no
                    ? 'N/A'
                    : user?.personal_addt.spouse_telephone_no
              }}
            </div>
          </div>

          <div
            class="col-12 border-black column no-wrap justify-center text-negative text-center text-italic text-weight-bold label-max-height bg-grey-5"
          >
            (Continue on sheet C7 if necessary)
          </div>

          <!-- endregion COLUMN 22 -->

          <!-- region COLUMN 24 -->
          <div class="col-12 row no-wrap border-black">
            <div class="row no-wrap border-black label-max-width">
              <div class="col-shrink bg-grey-5 text-right q-pl-sm row items-start">
                <div class="col-shrink row items-center q-pr-sm label-max-height">24.</div>
              </div>
              <div class="col-grow column bg-grey-5">
                <div
                  v-for="n in [`FATHER\'S SURNAME`, 'FIRST NAME', 'MIDDLE NAME']"
                  :key="`fatherLabel${n}`"
                  class="text-left row no-wrap items-center label-max-height"
                >
                  {{ n }}
                </div>
              </div>
            </div>
            <div class="col row text-uppercase">
              <div
                class="col-12 row no-wrap items-center border-black label-max-height f-field q-pl-sm"
              >
                {{ user?.father_name }}
              </div>
              <!-- Father First child_name and Extension in one row -->
              <div class="col-12 row no-wrap label-max-height">
                <!-- First child_name -->
                <div
                  class="col-grow row no-wrap items-center border-black f-field q-pl-sm text-uppercase"
                >
                  {{ user?.personal_addt.father_firstname }}
                </div>

                <!-- Extension - two columns inside -->
                <div class="col-shrink row no-wrap" style="min-width: 120px">
                  <!-- Label - gray -->
                  <div
                    class="col-6 bg-grey-5 border-black"
                    style="display: flex; align-items: center; padding: 0 4px"
                  >
                    <span style="font-size: 5px">NAME EXTENSION (JR, SR)</span>
                  </div>
                  <!-- Value - white -->
                  <div
                    class="col-6 border-black"
                    style="display: flex; align-items: center; font-size: xx-small; padding: 0 4px"
                  >
                    <span class="text-uppercase">{{ user?.father_name_ext ?? 'N/A' }}</span>
                  </div>
                </div>
              </div>
              <div
                class="col-12 row no-wrap items-center border-black label-max-height f-field q-pl-sm"
              >
                {{ user?.personal_addt.father_middlename }}
              </div>
            </div>
          </div>
          <!-- endregion COLUMN 24 -->

          <!-- region COLUMN 25 -->
          <div class="col-12 row no-wrap border-black">
            <div class="row no-wrap border-black label-max-width" style="border-right: 0">
              <div class="col-shrink bg-grey-5 text-right q-pl-sm row no-wrap items-start">
                <div class="col-shrink row no-wrap items-center q-pr-sm label-max-height">25.</div>
              </div>
              <div class="col-grow column no-wrap bg-grey-5">
                <div
                  v-for="n in ['MOTHER\'S MAIDEN NAME', 'SURNAME', 'FIRST NAME', 'MIDDLE NAME']"
                  :key="`motherLabel${n}`"
                  class="text-left row no-wrap items-center label-max-height"
                >
                  {{ n }}
                </div>
              </div>
            </div>
            <div class="col row text-uppercase">
              <div class="col-12 bg-grey-5 label-max-height border-black" style="border-left: 0" />
              <div class="col-12 row items-center border-black label-max-height f-field q-pl-sm">
                {{ user?.mother_name }}
              </div>
              <div class="col-12 row items-center border-black label-max-height f-field q-pl-sm">
                {{ user?.personal_addt.mother_firstname }}
              </div>
              <div class="col-12 row items-center border-black label-max-height f-field q-pl-sm">
                {{ user?.personal_addt.mother_middlename }}
              </div>
            </div>
          </div>
          <!-- endregion COLUMN 25 -->
        </div>
        <!-- COLUMNS 22, 24, 25 -->
        <div class="col-5 row page-fb">
          <div class="col-12 row no-wrap label-max-height">
            <div class="col-9 border-black row no-wrap q-pl-xs bg-grey-5">
              <div class="col-shrink text-right row no-wrap items-start">
                <div class="col-shrink row no-wrap items-center">23.</div>
              </div>
              <div class="col-grow f-multiline q-pl-xs row no-wrap items-center">
                NAME of CHILDREN<br />(Write full name and list all)
              </div>
            </div>
            <div class="col-3 border-black column flex-center bg-grey-5">
              <div class="f-multiline text-center">DATE OF BIRTH<br />(dd/mm/yyyy)</div>
            </div>
          </div>
          <div
            class="col-12 row no-wrap label-max-height text-uppercase"
            v-for="(child, n) in mainChildren"
            :key="`mainChild${n}`"
          >
            <div class="col-9 border-black column no-wrap justify-center q-pl-sm f-field">
              {{ child['child_name'] }}
            </div>
            <div class="col-3 border-black column no-wrap justify-center q-pl-sm f-field">
              {{ createDate(child['birthdate']).str }}
            </div>
          </div>
          <div
            class="col-12 row no-wrap label-max-height"
            v-for="n in Math.max(0, MAX_MAIN.children - mainChildren.length)"
            :key="`emptyMainChild${n}`"
          >
            <!-- Left column -->
            <div class="col-9 border-black f-field row flex-center">
              <span v-if="n === 1">N/A</span>
              <span v-else>&nbsp;</span>
            </div>

            <!-- Right column -->
            <div class="col-3 border-black f-field row flex-center">
              <span v-if="n === 1">N/A</span>
              <span v-else>&nbsp;</span>
            </div>
          </div>
          <div class="col-12 row no-wrap label-max-height">
            <div class="col-9 border-black"></div>
            <div class="col-3 border-black"></div>
          </div>
          <div
            class="col-12 border-black column no-wrap justify-center text-negative text-center text-italic text-weight-bold label-max-height bg-grey-5"
          >
            (Continue on sheet C7 if necessary)
          </div>
        </div>
        <!-- COLUMN 23 -->

        <div
          class="col-12 bg-grey-6 border-black text-weight-bold text-italic q-pl-xs text-weight-bold text-italic"
          style="font-size: small"
        >
          III. EDUCATIONAL BACKGROUND
        </div>

        <!-- start COLUMN 26 -->
        <div class="col-12 row bg-grey-5" style="max-height: 42px">
          <div class="col-shrink row border-black label-max-width">
            <div class="col-shrink q-py-sm q-pl-sm text-right">26.</div>
            <div class="col-grow text-left q-py-sm q-pl-sm">LEVEL</div>
          </div>
          <div class="col border-black flex flex-center" style="max-width: 120px">
            NAME OF SCHOOL
          </div>
          <div class="col-grow border-black column flex-center text-center f-multiline">
            BASIC EDUCATION/DEGREE/COURSE<br />(Write in full)
          </div>
          <div class="col-1 row">
            <div class="col-12 border-black text-center f-multiline q-py-xs">
              PERIOD OF ATTENDANCE
            </div>
            <div class="col-6 border-black text-center">From</div>
            <div class="col-6 border-black text-center">To</div>
          </div>
          <div
            class="col border-black column flex-center text-center f-multiline"
            style="max-width: 80px"
          >
            HIGHEST LEVEL<br />/UNITS EARNED<br />(if not graduated)
          </div>
          <div
            class="col-1 border-black column flex-center text-center f-multiline"
            style="max-width: 62px"
          >
            YEAR GRADUATED
          </div>
          <div
            class="col border-black column flex-center text-center f-multiline"
            style="max-width: 120px"
          >
            SCHOLARSHIP/ACADEMIC<br />HONORS RECEIVED
          </div>
        </div>

        <!-- Education Levels - static order, mapped from data or N/A -->
        <div
          v-for="level in [
            'ELEMENTARY',
            'SECONDARY',
            'VOCATIONAL/TRADE SCHOOL',
            'COLLEGE',
            'GRADUATE STUDIES',
          ]"
          :key="`educLevel-${level}`"
          class="col-12 row no-wrap label-max-height text-uppercase"
        >
          <template v-if="getEducationForLevel(level)">
            <!-- Get the education item once -->
            <template
              v-for="educationItem in [getEducationForLevel(level)]"
              :key="`educationItem-${level}-${educationItem.school}`"
            >
              <div
                class="col-shrink border-black label-max-width f-field row items-center q-pl-sm"
                style="font-size: 9px"
              >
                {{ level }}
              </div>
              <div
                class="col border-black row no-wrap flex-center text-center f-multiline"
                :style="`max-width: 120px; font-size:${measure(educationItem.school, 30, 45)}px`"
              >
                {{ educationItem['school'] }}
              </div>
              <div
                class="col border-black row no-wrap flex-center text-center f-multiline f-field"
                :style="`font-size:${measure(formatDegree(educationItem.Degree), 40, 55)}px`"
              >
                {{ formatDegree(educationItem['degree']) }}
              </div>
              <div class="col-1 row no-wrap">
                <div
                  class="col-6 label-max-height border-black row no-wrap flex-center text-center f-field"
                >
                  {{ String(educationItem['date_attended'] ?? '').slice(0, 4) }}
                </div>
                <div
                  class="col-6 label-max-height border-black row no-wrap flex-center text-center f-field"
                >
                  {{ String(educationItem['date_attended'] ?? '').slice(-4) }}
                </div>
              </div>
              <div class="col border-black row no-wrap flex-center f-field" style="max-width: 80px">
                {{ educationItem['graduated'] === 'YES' ? 'N/A' : educationItem['num_units'] }}
              </div>
              <div
                class="col-1 border-black row no-wrap flex-center text-center f-field"
                style="max-width: 62px"
              >
                {{
                  educationItem['graduated'] !== 'YES'
                    ? 'N/A'
                    : String(educationItem['date_attended'] ?? '').slice(-4)
                }}
              </div>
              <div
                class="col border-black row no-wrap flex-center text-center f-field"
                style="max-width: 120px"
              >
                {{ !educationItem['honors'] ? 'N/A' : educationItem['honors'] }}
              </div>
            </template>
          </template>

          <template v-else>
            <!-- Empty row -->
            <div
              class="col-shrink border-black label-max-width f-field row items-center q-pl-sm text-uppercase"
              style="font-size: 9px"
            >
              {{ level }}
            </div>
            <div
              class="col border-black row no-wrap flex-center text-center f-multiline"
              style="max-width: 120px"
            >
              N/A
            </div>
            <div class="col border-black row no-wrap flex-center text-center f-multiline f-field">
              N/A
            </div>
            <div class="col-1 row no-wrap">
              <div
                class="col-6 label-max-height border-black row no-wrap flex-center text-center f-field"
              >
                N/A
              </div>
              <div
                class="col-6 label-max-height border-black row no-wrap flex-center text-center f-field"
              >
                N/A
              </div>
            </div>
            <div class="col border-black row no-wrap flex-center f-field" style="max-width: 80px">
              N/A
            </div>
            <div
              class="col-1 border-black row no-wrap flex-center text-center f-field"
              style="max-width: 62px"
            >
              N/A
            </div>
            <div
              class="col border-black row no-wrap flex-center text-center f-field"
              style="max-width: 120px"
            >
              N/A
            </div>
          </template>
        </div>
        <!-- end COLUMN 26 -->

        <div
          class="col-12 bg-grey-5 border-black text-italic q-pl-xs text-center text-negative text-weight-bold"
          style="font-size: x-small"
        >
          (Continue on sheet C8 if necessary)
        </div>

        <div class="col-12 row no-wrap border-black label-max-height">
          <div
            class="col-shrink border-black label-max-width row no-wrap flex-center text-weight-bold"
            style="font-size: small"
          >
            SIGNATURE
          </div>
          <div class="col" style="max-width: 120px" />
          <div class="col-grow" />
          <div
            class="col-1 border-black row no-wrap flex-center text-weight-bold"
            style="font-size: small"
          >
            DATE
          </div>
          <div class="col" style="max-width: 80px" />
          <div class="col-1" style="max-width: 62px" />
          <div class="col" style="max-width: 120px" />
        </div>

        <div class="col-12 row reverse no-wrap text-italic text-weight-light q-pt-xs q-pb-md">
          CS FORM 212 (Revised 2026), Page 1 of {{ pages.length }}
        </div>
      </div>
      <!-- endregion PAGE 1 -->
    </div>

    <!-- PAGE 2 -->
    <div class="col-12 row q-px-md q-pt-xs page-cv" style="aspect-ratio: 1/1.5">
      <div
        class="col-12 bg-grey-6 border-black text-weight-bold text-italic q-pl-xs"
        style="font-size: small"
      >
        IV. CIVIL SERVICE ELIGIBILITY
      </div>

      <div class="col-12 row no-wrap bg-grey-5" style="max-height: 42px">
        <div class="col-5 row no-wrap border-black label-max-width">
          <div class="col-shrink q-pt-xs q-pl-sm text-right">27.</div>
          <div class="col-grow text-left q-py-sm q-px-xs text-center f-multiline">
            CAREER SERVICE/RA 1080 (BOARD/BAR) UNDER<br />
            SPECIAL LAWS/CES/CSEE <br />BARANGAY ELIGIBILITY/DRIVER'S LICENSE
          </div>
        </div>
        <div class="col-1 border-black row flex-center text-center f-multiline">
          RATING<br />(if applicable)
        </div>
        <div
          class="col border-black row flex-center text-center f-multiline"
          style="max-width: 80px"
        >
          DATE OF EXAMINATION /<br />CONFERMENT
        </div>
        <div class="col border-black row flex-center text-center f-multiline">
          PLACE OF EXAMINATION / CONFERMENT
        </div>
        <div class="col-2 column no-wrap">
          <div class="col border-black text-center f-multiline q-py-xs">
            LICENSE (if applicable)
          </div>
          <div class="col-6 row no-wrap">
            <div class="col-6 border-black q-py-xs text-center">NUMBER</div>
            <div class="col-6 border-black row flex-center f-multiline">Date of<br />Validity</div>
          </div>
        </div>
      </div>
      <div
        v-for="(item, n) in mainEligibilities"
        class="col-12 row no-wrap label-max-height text-uppercase"
        :key="`mainEligi${n}`"
      >
        <div class="col-5 row no-wrap border-black label-max-width q-pl-xs">
          {{ item['service'] }}
        </div>
        <div class="col-1 border-black row flex-center text-center f-multiline">
          {{ parseFloat(item['rates'])?.toFixed(2) }}
        </div>
        <div
          class="col border-black row flex-center text-center f-multiline"
          style="max-width: 80px; font-size: 8px"
        >
          {{ createDate(item['dates']).monthDayYearStr }}
        </div>
        <div
          class="col border-black row flex-center text-center f-multiline"
          :style="`font-size:${measure(item.Place, 60, 90)}px`"
        >
          {{ item['place'] }}
        </div>
        <div class="col-2 row no-wrap">
          <div class="col-6 border-black q-py-xs text-center">
            {{ !item['license_no'] ? 'N/A' : item['license_no'] }}
          </div>
          <div class="col-6 border-black q-py-xs text-center f-multiline">
            {{
              item['license_date'] === '1900-01-01'
                ? 'N/A'
                : !item['license_date']
                  ? 'N/A'
                  : createDate(item['license_date']).str
            }}
          </div>
        </div>
      </div>
      <div
        v-for="n in Math.max(0, MAX_MAIN.eligibilities - mainEligibilities.length)"
        class="col-12 row no-wrap label-max-height"
        :key="`emptyMainEligi${n}`"
      >
        <div
          class="col-5 row items-center border-black label-max-width f-multiline q-pl-xs f-field row flex-center"
        >
          {{ n === 1 ? 'N/A' : '' }}
        </div>
        <div class="col-1 border-black f-multiline row flex-center text-center f-field">
          {{ n === 1 ? 'N/A' : '' }}
        </div>
        <div
          class="col border-black f-multiline row flex-center text-center f-field"
          style="max-width: 80px"
        >
          {{ n === 1 ? 'N/A' : '' }}
        </div>
        <div class="col border-black row flex-center text-center f-field">
          {{ n === 1 ? 'N/A' : '' }}
        </div>
        <div class="col-2 row no-wrap">
          <div class="col-6 border-black row flex-center text-center f-field">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col-6 border-black row flex-center text-center f-field">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
        </div>
      </div>

      <div
        class="col-12 bg-grey-5 border-black text-weight-bold text-italic q-pl-xs text-center text-negative text-weight-bold text-italic"
        style="font-size: x-small"
      >
        (Continue on sheet C9 if necessary)
      </div>

      <div
        class="col-12 bg-grey-6 border-black text-weight-bold text-italic q-pl-xs column no-wrap"
        style="max-height: 30px"
      >
        <div class="col" style="font-size: small">V. WORK EXPERIENCE</div>
        <div class="col">
          (Include private employment. Start from your recent work) Description of duties should be
          indicated in the attached Work Experience sheet.
        </div>
      </div>

      <div class="col-12 row no-wrap bg-grey-5" style="max-height: 50px">
        <div class="col-shrink column no-wrap label-max-width">
          <div class="col border-black row no-wrap content-start">
            <div class="col-shrink q-pl-sm text-right">28.</div>
            <div class="col-grow q-px-xs f-multiline">INCLUSIVE DATES<br />(dd/mm/yyyy)</div>
          </div>
          <div class="col-6 row no-wrap">
            <div class="col-6 border-black q-py-xs text-center">From</div>
            <div class="col-6 border-black q-py-xs text-center">To</div>
          </div>
        </div>
        <div class="col border-black row no-wrap flex-center text-center f-multiline">
          POSITION TITLE<br />(Write in full / Do not abbreviate)
        </div>
        <div class="col border-black row no-wrap flex-center text-center f-multiline">
          DEPARTMENT / AGENCY / OFFICE / COMPANY<br />(Write in full / Do not abbreviate)
        </div>
        <div class="col-1 border-black row no-wrap flex-center text-center f-multiline">
          MONTHLY SALARY
        </div>
        <div class="col border-black row no-wrap flex-center text-center f-multiline">
          SALARY / JOB / PAY GRADE<br />(if applicable) & <br />STEP INCREMENT <br />(Format "00-0")
        </div>
        <div
          class="col border-black row no-wrap flex-center text-center f-multiline"
          style="max-width: 80px"
        >
          STATUS OF<br />APPOINTMENT
        </div>
        <div class="col-1 border-black row no-wrap flex-center text-center f-multiline">
          GOV'T<br />SERVICE<br />(Y/N)
        </div>
      </div>

      <div
        v-for="(item, n) in mergedExperiences"
        class="col-12 row no-wrap label-max-height text-uppercase"
        :key="`mainExp${n}`"
      >
        <div class="col-shrink row label-max-width">
          <div class="col-6 border-black row flex-center">
            {{ createDate(item['date_from']).str }}
          </div>
          <div class="col-6 border-black row flex-center">
            {{
              String(item['date_to'] ?? '')
                .toLowerCase()
                .includes('current')
                ? 'PRESENT'
                : createDate(item['date_to']).str
            }}
          </div>
        </div>
        <div
          class="col border-black flex flex-center text-center f-multiline"
          :style="`font-size:${measure(item.position, 40, 65)}px`"
        >
          {{ item['position'] }}
        </div>
        <div
          class="col border-black column flex-center text-center f-multiline"
          :style="`font-size:${measure(item.company, 50, 75)}px`"
        >
          {{ item['company'] }}
        </div>
        <div class="col-1 border-black row items-center justify-end text-right q-pr-xs">
          {{ formatMoney(item['salary']) }}
        </div>
        <div class="col border-black column flex-center text-center f-multiline">
          {{ item['grade'] }}
        </div>
        <div
          class="col border-black column flex-center text-center f-multiline"
          style="max-width: 80px"
        >
          {{
            item['status']?.toLowerCase().includes('regular')
              ? 'PERMANENT'
              : item['status']?.toLowerCase().includes('contractual')
                ? 'JOB ORDER'
                : item['status']
          }}
        </div>
        <div class="col-1 border-black column flex-center text-center f-multiline">
          {{ item['is_government']?.charAt(0) }}
        </div>
      </div>

      <div
        v-for="n in Math.max(0, MAX_MAIN.experiences - mergedExperiences.length)"
        class="col-12 row no-wrap label-max-height"
        :key="`emptyMainExp${n}`"
      >
        <div class="col-shrink row no-wrap label-max-width">
          <div class="col-6 border-black row flex-center text-center f-field">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col-6 border-black row flex-center text-center f-field">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
        </div>
        <div class="col border-black f-multiline row flex-center text-center f-field">
          {{ n === 1 ? 'N/A' : '' }}
        </div>
        <div class="col border-black f-multiline row flex-center text-center f-field">
          {{ n === 1 ? 'N/A' : '' }}
        </div>
        <div class="col-1 border-black row flex-center text-center f-field">
          {{ n === 1 ? 'N/A' : '' }}
        </div>
        <div class="col border-black f-multiline row flex-center text-center f-field">
          {{ n === 1 ? 'N/A' : '' }}
        </div>
        <div
          class="col border-black f-multiline row flex-center text-center f-field"
          style="max-width: 80px"
        >
          {{ n === 1 ? 'N/A' : '' }}
        </div>
        <div class="col-1 border-black f-multiline row flex-center text-center f-field">
          {{ n === 1 ? 'N/A' : '' }}
        </div>
      </div>

      <div
        class="col-12 bg-grey-5 border-black text-weight-bold text-italic q-pl-xs text-center text-negative text-weight-bold text-italic"
        style="font-size: x-small"
      >
        (Continue on sheet C6 if necessary)
      </div>

      <div class="col-12 row no-wrap border-black label-max-height">
        <div
          class="col-shrink border-black label-max-width row flex-center text-weight-bold"
          style="font-size: small"
        >
          SIGNATURE
        </div>
        <div class="col" style="max-width: 120px" />
        <div class="col-grow" />
        <div class="col-1 border-black row flex-center text-weight-bold" style="font-size: small">
          DATE
        </div>
        <div class="col" style="max-width: 80px" />
        <div class="col-1" style="max-width: 62px" />
        <div class="col" style="max-width: 120px" />
      </div>

      <div class="col-12 row reverse text-italic text-weight-light q-pt-xs q-pb-sm">
        CS FORM 212 (Revised 2026), Page 2 of {{ pages.length }}
      </div>
    </div>

    <!-- PAGE 3 -->
    <div class="col-12 row q-px-md q-pt-md" style="aspect-ratio: 1/1.52">
      <div
        class="col-12 bg-grey-6 border-black text-weight-bold text-italic q-pl-xs"
        style="font-size: small"
      >
        VI. LEARNING AND DEVELOPMENT (L&D) INTERVENTIONS/TRAINING PROGRAMS ATTENDED
      </div>

      <div class="col-12 row bg-grey-5">
        <div class="col row border-black label-max-width">
          <div class="col-shrink q-py-sm q-pl-sm text-right">29.</div>
          <div class="col row items-center text-left q-py-sm q-px-xs text-center f-multiline">
            TITLE OF LEARNING AND DEVELOPMENT INTERVENTIONS/TRAINING PROGRAMS<br />(Write in full)
          </div>
        </div>
        <div class="col-2 row text-center f-multiline">
          <div class="col-12 border-black row flex-center q-py-sm q-px-xs text-center f-multiline">
            INCLUSIVE DATES OF ATTENDANCE<br />(dd/mm/yyyy)
          </div>
          <div class="col-6 border-black q-py-xs text-center">From</div>
          <div class="col-6 border-black q-py-xs text-center">To</div>
        </div>
        <div
          class="col-1 border-black column flex-center text-center f-multiline"
          style="max-width: 40px"
        >
          NO. OF HOURS
        </div>
        <div class="col-1 border-black column flex-center text-center f-multiline">
          Type of L&D<br />(Managerial / Supervisory / Technical / etc)
        </div>
        <div class="col-3 border-black column flex-center text-center f-multiline">
          CONDUCTED/SPONSORED BY<br />(Write in full)
        </div>
      </div>

      <div
        v-for="(item, n) in mainInterventions"
        class="col-12 row label-max-height text-uppercase"
        :key="`mainTrain${n}`"
      >
        <div class="col row border-black label-max-width">
          <div
            class="col-shrink row items-center text-left q-px-xs f-field f-multiline"
            :style="`font-size: ${measure(item.Training)}px`"
          >
            {{ item['training_name'] }}
          </div>
        </div>
        <div class="col-2 row f-multiline">
          <div class="col-6 border-black q-py-xs text-center">
            {{ createDate(item['date_from']).str }}
          </div>
          <div class="col-6 border-black q-py-xs text-center">
            {{ createDate(item['date_to']).str }}
          </div>
        </div>
        <div
          class="col-1 border-black column justify-center text-right q-pr-xs f-multiline"
          style="max-width: 40px"
        >
          {{ item['num_hours'] }}
        </div>
        <div
          class="col-1 border-black column flex-center text-center"
          :style="`font-size:${measureType(item.type)}px; word-break: break-word;`"
          :title="item['type']"
        >
          {{ item['type'] }}
        </div>
        <div
          class="col-3 border-black row items -center text-left f-field q-px-xs f-multiline"
          :style="`font-size: ${measure(item.Conductor, 60, 90)}px`"
        >
          {{ item['conductor'] }}
        </div>
      </div>
      <template v-if="MAX_MAIN.trainings - mainInterventions.length > 0">
        <div
          v-for="n in Math.max(0, MAX_MAIN.trainings - mainInterventions.length)"
          class="col-12 row label-max-height"
          :key="`emptyMainTrain${n}`"
        >
          <div class="col row border-black label-max-width">
            <div class="col row flex-center q-py-sm q-px-xs f-field text-center f-multiline">
              {{ n === 1 ? 'N/A' : '' }}
            </div>
          </div>
          <div class="col-2 row f-multiline">
            <div class="col-6 border-black q-py-xs text-center f-field">
              {{ n === 1 ? 'N/A' : '' }}
            </div>
            <div class="col-6 border-black q-py-xs text-center f-field">
              {{ n === 1 ? 'N/A' : '' }}
            </div>
          </div>
          <div
            class="col-1 border-black column flex-center text-center f-multiline f-field"
            style="max-width: 40px"
          >
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col-1 border-black column flex-center text-center f-multiline f-field">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col-3 border-black column flex-center text-center f-multiline f-field">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
        </div>
      </template>

      <div
        class="col-12 bg-grey-5 border-black text-weight-bold text-italic q-pl-xs text-center text-negative text-weight-bold text-italic"
        style="font-size: x-small"
      >
        (Continue on sheet C5 if necessary)
      </div>
      <div
        class="col-12 bg-grey-6 border-black text-weight-bold text-italic q-pl-xs"
        style="font-size: small"
      >
        VII. VOLUNTARY WORK OR INVOLVEMENT IN CIVIC / NON-GOVERNMENT / PEOPLE / VOLUNTARY
        ORGANIZATION/S
      </div>

      <div class="col-12 row no-wrap bg-grey-5">
        <div class="col row q-pl-xs border-black label-max-width">
          <div class="col-shrink q-py-sm q-pl-sm text-right">30.</div>
          <div class="col-grow row items-center text-left q-py-sm q-px-xs text-center f-multiline">
            NAME & ADDRESS OF ORGANIZATION<br />(Write in full)
          </div>
        </div>
        <div class="col-2 row flex-center text-center f-multiline">
          <div class="col-12 border-black row flex-center q-py-sm q-px-xs text-center f-multiline">
            INCLUSIVE DATES<br />(dd/mm/yyyy)
          </div>
          <div class="col-6 border-black q-py-xs text-center">From</div>
          <div class="col-6 border-black q-py-xs text-center">To</div>
        </div>
        <div class="col-1 border-black column flex-center text-center f-multiline">
          NUMBER OF HOURS
        </div>
        <div class="col border-black row items-center q-pl-xs f-multiline">
          POSITION / NATURE OF WORK
        </div>
      </div>
      <div
        v-for="(item, n) in mainVolunteerings"
        class="col-12 row no-wrap label-max-height text-uppercase"
        :key="`mainVolunt${n}`"
      >
        <div class="col q-pl-xs border-black label-max-width row items-center f-multiline">
          {{ item['org_name'] }}
        </div>
        <div class="col-2 row text-center">
          <div class="col-6 border-black q-py-xs text-center">
            {{ createDate(item['date_from']).str }}
          </div>
          <div class="col-6 border-black q-py-xs text-center">
            {{ createDate(item['date_to']).str }}
          </div>
        </div>
        <div class="col-1 border-black column flex-center text-center f-multiline">
          {{ !item['no_hours'] ? 'N/A' : item['no_hours'] }}
        </div>
        <div
          class="col border-black row items-center q-pl-xs f-multiline"
          :style="`font-size:${measure(item['org_position'], 90, 120)}px`"
        >
          {{ item['org_position'] }}
        </div>
      </div>

      <template v-if="MAX_MAIN.volunteerings - mainVolunteerings.length > 0">
        <div
          v-for="n in Math.max(0, MAX_MAIN.volunteerings - mainVolunteerings.length)"
          class="col-12 row no-wrap label-max-height"
          :key="`emptyMainVolunt${n}`"
        >
          <div class="col q-pl-xs border-black label-max-width f-field row flex-center">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col-2 row">
            <div class="col-6 border-black q-py-xs text-center f-field">
              {{ n === 1 ? 'N/A' : '' }}
            </div>
            <div class="col-6 border-black q-py-xs text-center f-field">
              {{ n === 1 ? 'N/A' : '' }}
            </div>
          </div>
          <div class="col-1 border-black column flex-center f-field">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col border-black row item-center q-pl-xs f-field">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
        </div>
      </template>

      <div
        class="col-12 bg-grey-5 border-black text-weight-bold text-italic q-pl-xs text-center text-negative text-weight-bold text-italic"
        style="font-size: x-small"
      >
        (Continue on sheet C10 if necessary)
      </div>
      <div
        class="col-12 bg-grey-6 border-black text-weight-bold text-italic q-pl-xs"
        style="font-size: small"
      >
        VIII. OTHER INFORMATION
      </div>

      <div class="col-12 row no-wrap bg-grey-5">
        <div class="col-3 border-black q-pl-xs q-py-xs">31. SPECIAL SKILLS and HOBBIES</div>
        <div class="col border-black q-pl-xs q-py-xs f-multiline">
          32. NON-ACADEMIC DISTINCTIONS / RECOGNITION<br />(Write in full)
        </div>
        <div class="col-3 border-black q-pl-xs q-py-xs f-multiline">
          33. MEMBERSHIP IN ASSOCIATION / ORGANIZATION<br />(Write in full)
        </div>
      </div>
      <!-- Main page OTHER INFO -->
      <div class="col-12 row no-wrap">
        <!-- TODO: implement databinding -->
        <div class="col-3 column no-wrap">
          <div
            v-for="(item, n) in skills[0]"
            class="col-shrink row items-center border-black label-max-height f-field f-multiline text-uppercase q-pl-xs"
            :style="`font-size:${measure(item.skill_name, 50, 75)}px`"
            :key="`mainSkills${n}`"
          >
            {{ item.skill_name }}
          </div>
          <!-- Empty rows - show N/A only on first empty row -->
          <div
            v-for="n in Math.max(0, MAX_MAIN.skills - skills[0].length)"
            :key="`emptyMainSkills${n}`"
            class="col-shrink border-black label-max-height row flex-center f-field"
          >
            {{ n === 1 ? 'N/A' : '' }}
          </div>
        </div>

        <div class="col column no-wrap">
          <div
            v-for="(item, n) in nonAcademic[0]"
            class="col-shrink row items-center border-black label-max-height f-field f-multiline text-uppercase q-pl-xs"
            :style="`font-size:${measure(item.non_academic_name, 125, 170)}px`"
            :key="`mainNonAcademic${n}`"
          >
            {{ item.non_academic_name }}
          </div>
          <!-- Empty rows - show N/A only on first empty row -->
          <div
            v-for="n in Math.max(0, MAX_MAIN.nonAcademic - nonAcademic[0].length)"
            :key="`emptyMainNonAcademic${n}`"
            class="col-shrink border-black label-max-height row flex-center f-field"
          >
            {{ n === 1 ? 'N/A' : '' }}
          </div>
        </div>

        <div class="col-3 column no-wrap">
          <div
            v-for="(item, n) in organizations[0]"
            class="col-shrink border-black row items-center label-max-height f-multiline text-uppercase q-pl-xs"
            :style="`font-size:${measure(item.organization_name, 50, 75)}px`"
            :key="`mainOrganization${n}`"
          >
            {{ item.organization_name }}
          </div>
          <!-- Empty rows - show N/A only on first empty row -->
          <div
            v-for="n in Math.max(0, MAX_MAIN.organizations - organizations[0].length)"
            :key="`emptyMainOrganization${n}`"
            class="col-shrink border-black label-max-height row flex-center f-field"
          >
            {{ n === 1 ? 'N/A' : '' }}
          </div>
        </div>
      </div>

      <div
        class="col-12 bg-grey-5 border-black text-weight-bold text-italic q-pl-xs text-center text-negative text-weight-bold text-italic"
        style="font-size: x-small"
      >
        (Continue on sheet C11 if necessary)
      </div>

      <div class="col-12 row border-black">
        <div
          class="col-shrink label-max-height border-black label-max-width row flex-center text-weight-bold"
          style="font-size: small"
        >
          SIGNATURE
        </div>
        <div class="col label-max-height" style="max-width: 120px" />
        <div class="col-grow label-max-height" />
        <div
          class="col-1 label-max-height border-black row flex-center text-weight-bold"
          style="font-size: small"
        >
          DATE
        </div>
        <div class="col label-max-height" style="max-width: 80px" />
        <div class="col-1 label-max-height" style="max-width: 62px" />
        <div class="col label-max-height" style="max-width: 120px" />
      </div>

      <div class="col-12 row reverse text-italic text-weight-light q-pt-xs q-pb-sm">
        CS FORM 212 (Revised 2026), Page 3 of {{ pages.length }}
      </div>
    </div>

    <!-- region PAGE 4 -->
    <div class="col-12 row q-px-md q-pt-lg" style="aspect-ratio: 1/1.52">
      <!-- region COLUMN 34  -->
      <div class="col-12 column no-wrap">
        <!-- Question header -->
        <div class="col row no-wrap">
          <div class="col-8 border-black column no-wrap" style="border-bottom: 0">
            <div class="col-4 q-px-sm row no-wrap">
              <div class="col-shrink text-right">34.</div>
              <div class="col q-pl-xs f-field f-multiline" style="line-height: 1.1em">
                Are you related by consanguinity or affinity to the appointing or recommending
                authority, or to the chief of bureau or office or to the person who has immediate
                supervision over you in the Office, Bureau or Department where you will be
                apppointed,
              </div>
            </div>
          </div>
          <div class="col-4 border-black column no-wrap" style="border-bottom: 0" />
        </div>

        <!-- Part A: within the third degree -->
        <div class="col row no-wrap" style="max-height: 12px">
          <div class="col-8 border-black-x q-pl-lg row no-wrap items-center">
            a. within the third degree?
          </div>
          <div class="col-4 border-black-x row no-wrap q-pl-lg">
            <q-checkbox
              v-for="ans in ['YES', 'NO']"
              :key="`choice1-${ans}`"
              :label="ans"
              class="col-6"
              size="sm"
              color="black"
              dense
              checked-icon="img:/f/check_box_24dp.png"
              unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
              :model-value="user?.q1 === ans"
            />
          </div>
        </div>

        <!-- If YES details for Part A (no bottom border) -->
        <div class="col row no-wrap">
          <div class="col-8 border-black-x q-pl-lg row no-wrap items-center" />
          <div class="col-4 border-black-x row q-px-lg">
            <div class="col-12" style="max-height: 12px">If YES, give details:</div>
            <div class="col-12" style="border-bottom: thin solid black; height: 12px">
              {{ user?.r1 }}
            </div>
            <div class="col-12 q-pb-xs" />
          </div>
        </div>

        <!-- Part B: within the fourth degree -->
        <div class="col row no-wrap" style="max-height: 12px">
          <div class="col-8 border-black-x q-pl-lg row no-wrap items-center">
            b. within the fourth degree (for Local Government Unit - Career Employees)?
          </div>
          <div class="col-4 border-black-x row no-wrap q-pl-lg">
            <q-checkbox
              v-for="ans in ['YES', 'NO']"
              :key="`choice2-${ans}`"
              :label="`${ans} ${
                user.status === 'CO-TERMINOUS' && ans === 'NO' ? 'NON-CAREER' : ''
              }`"
              class="col-6"
              size="sm"
              color="black"
              dense
              checked-icon="img:/f/check_box_24dp.png"
              unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
              :model-value="user?.q11 === ans"
            />
          </div>
        </div>

        <!-- If YES details for Part B (with bottom border) -->
        <div class="col row no-wrap" style="border-bottom: thin solid black">
          <div class="col-8 border-black-x q-pl-lg row no-wrap items-center" />
          <div class="col-4 border-black-x row q-px-lg">
            <div class="col-12" style="max-height: 12px">If YES, give details:</div>
            <div class="col-12" style="border-bottom: thin solid black; height: 12px">
              {{ user?.r11 }}
            </div>
            <div class="col-12 q-pb-lg" />
          </div>
        </div>
      </div>
      <!-- endregion COLUMN 34  -->

      <!-- region COLUMN 35  -->
      <div class="col-12 column no-wrap">
        <div class="col-shrink row no-wrap">
          <div class="col-8 border-black column no-wrap" style="border-bottom: 0">
            <div class="col-4 q-px-sm row no-wrap">
              <div class="col-shrink text-right">35.</div>
              <div class="col q-pl-xs f-field">
                a. Have you ever been found guilty of any administrative offense?
              </div>
            </div>
          </div>
          <div class="col-4 border-black row no-wrap q-pl-lg" style="border-bottom: 0">
            <q-checkbox
              v-for="ans in ['YES', 'NO']"
              :key="`choice3-${ans}`"
              :label="ans"
              class="col-6"
              size="sm"
              color="black"
              dense
              checked-icon="img:/f/check_box_24dp.png"
              unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
              :model-value="user?.q4 === ans"
            />
          </div>
        </div>
        <div class="col-grow row no-wrap">
          <div class="col-8 border-black-x" />
          <div class="col-4 border-black-x column no-wrap q-px-lg">
            <div class="col-shrink">If YES, give details:</div>
            <div class="col-shrink" style="border-bottom: thin solid black; height: 12px">
              {{ user?.r4 }}
            </div>
            <div class="col-shrink q-py-xs" />
          </div>
        </div>

        <div class="col-shrink row no-wrap">
          <div class="col-8 border-black-x column no-wrap">
            <div class="col-4 q-pr-sm q-pl-lg f-field">
              b. Have you been criminally charged before any court?
            </div>
          </div>
          <div class="col-4 border-black-x row no-wrap q-pl-lg">
            <q-checkbox
              v-for="ans in ['YES', 'NO']"
              :key="`choice4-${ans}`"
              :label="ans"
              class="col-6"
              size="sm"
              color="black"
              dense
              checked-icon="img:/f/check_box_24dp.png"
              unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
              :model-value="user?.q7 === ans"
            />
          </div>
        </div>
        <div class="col-grow row no-wrap" style="border-bottom: thin solid black">
          <div class="col-8 border-black-x" />
          <div class="col-4 border-black-x column no-wrap q-px-lg">
            <div class="col-5 row no-wrap">
              <div class="col-shrink text-right q-pr-sm">If YES, give details:</div>
              <div class="col-grow" style="border-bottom: thin solid black; height: 14px">
                {{ user?.r7 }}
              </div>
            </div>

            <div class="col-shrink column no-wrap">
              <div class="col-6 row no-wrap">
                <div class="col-5 text-right q-pr-sm">Date Filed:</div>
                <div class="col-grow" style="border-bottom: thin solid black; height: 14px">
                  {{ date.formatDate(user?.personal_addt.date_filed, 'MM/DD/YYYY') }}
                </div>
              </div>
              <div class="col-6 row no-wrap">
                <div class="col-5 text-right q-pr-sm">Status of Case/s</div>
                <div class="col-grow" style="border-bottom: thin solid black; height: 14px">
                  <!-- {{ user?.r7 }} -->
                </div>
              </div>
            </div>
            <div class="col-shrink q-py-xs" />
          </div>
        </div>
      </div>
      <!-- endregion COLUMN 35 -->

      <!-- region COLUMN 36  -->
      <div class="col-12 column no-wrap">
        <div class="col-shrink row no-wrap">
          <div class="col-8 border-black column no-wrap" style="border-bottom: 0">
            <div class="col-4 row no-wrap">
              <div class="col-shrink q-px-sm text-right">36.</div>
              <div class="col q-pr-sm f-field f-multiline" style="line-height: 1.1em">
                Have you ever been convicted of any crime or violation of any law, decree, ordinance
                or regulation by any court or tribunal?
              </div>
            </div>
          </div>
          <div class="col-4 border-black-x row no-wrap q-pl-lg">
            <q-checkbox
              v-for="ans in ['YES', 'NO']"
              :key="`choice5-${ans}`"
              :label="ans"
              class="col-6"
              size="sm"
              color="black"
              dense
              checked-icon="img:/f/check_box_24dp.png"
              unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
              :model-value="user?.q3 === ans"
            />
          </div>
        </div>
        <div class="col row no-wrap" style="border-bottom: thin solid black">
          <div class="col-8 border-black-x q-pl-lg row no-wrap items-center" />
          <div class="col-4 border-black-x row q-px-lg">
            <div class="col-12" style="max-height: 12px">If YES, give details:</div>
            <div class="col-12" style="border-bottom: thin solid black; height: 12px">
              {{ user?.r3 }}
            </div>
            <div class="col-12 q-pb-xs" />
          </div>
        </div>
      </div>
      <!-- endregion COLUMN 36 -->

      <!-- region COLUMN 37  -->
      <div class="col-12 column no-wrap">
        <div class="col-shrink row no-wrap">
          <div class="col-8 border-black column no-wrap" style="border-bottom: 0">
            <div class="col-4 row no-wrap">
              <div class="col-shrink q-px-sm text-right">37.</div>
              <div class="col q-pr-sm f-field f-multiline" style="line-height: 1.1em">
                Have you ever been separated from the service in any of the following modes:
                resignation, retirement, dropped from the rolls, dismissal, termination, end of
                term, finished contract or phased out (abolition) in the public or private sector?
              </div>
            </div>
          </div>
          <div class="col-4 border-black-x row no-wrap q-pl-lg">
            <q-checkbox
              v-for="ans in ['YES', 'NO']"
              :key="`choice6-${ans}`"
              :label="ans"
              class="col-6"
              size="sm"
              color="black"
              dense
              checked-icon="img:/f/check_box_24dp.png"
              unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
              :model-value="user?.q5 === ans"
            />
          </div>
        </div>
        <div class="col row no-wrap" style="border-bottom: thin solid black">
          <div class="col-8 border-black-x q-pl-lg row no-wrap items-center" />
          <div class="col-4 border-black-x row q-px-lg">
            <div class="col-12" style="max-height: 12px">If YES, give details:</div>
            <div class="col-12" style="border-bottom: thin solid black; height: 12px">
              {{ user?.r5 }}
            </div>
            <div class="col-12 q-pb-xs" />
          </div>
        </div>
      </div>
      <!-- endregion COLUMN 37 -->

      <!-- region COLUMN 38  -->
      <div class="col-12 column no-wrap">
        <div class="col-shrink row no-wrap">
          <div class="col-8 border-black column no-wrap" style="border-bottom: 0">
            <div class="col-4 q-px-sm row no-wrap">
              <div class="col-shrink text-right">38.</div>
              <div class="col q-pl-xs f-field">
                a. Have you ever been a candidate in a national or local election held within the
                last year (except Barangay election)?
              </div>
            </div>
          </div>
          <div class="col-4 border-black row no-wrap q-pl-lg" style="border-bottom: 0">
            <q-checkbox
              v-for="ans in ['YES', 'NO']"
              :key="`choice7-${ans}`"
              :label="ans"
              class="col-6"
              size="sm"
              color="black"
              dense
              checked-icon="img:/f/check_box_24dp.png"
              unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
              :model-value="user?.q6 === ans"
            />
          </div>
        </div>

        <div class="col-grow row no-wrap">
          <div class="col-8 border-black-x" />
          <div class="col-4 border-black-x row q-px-lg">
            <div class="col-12 row no-wrap">
              <div class="col-shrink ellipsis row no-wrap">If YES, give details:</div>
              <div class="col-grow ellipsis" style="border-bottom: thin solid black">
                {{ user?.r6 }}
              </div>
            </div>
            <div class="col-12 q-pb-xs" />
          </div>
        </div>

        <div class="col-shrink row no-wrap">
          <div class="col-8 border-black-x column no-wrap">
            <div class="col-4 q-pr-sm q-pl-lg f-field" style="line-height: 1.1em">
              b. Have you resigned from the government service during the three (3)-month period
              before the last election to promote/actively campaign for a national or local
              candidate?
            </div>
          </div>
          <div class="col-4 border-black-x row no-wrap q-pl-lg">
            <q-checkbox
              v-for="(value, key) in {
                YES: user?.personal_addt?.local === 'YES',
                NO: user?.personal_addt?.local === 'NO',
              }"
              :key="`choice8-${key}`"
              :label="key"
              class="col-6"
              size="sm"
              color="black"
              dense
              checked-icon="img:/f/check_box_24dp.png"
              unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
              :model-value="value"
            />
          </div>
        </div>
        <div class="col-grow row no-wrap border-black-x" style="border-bottom: thin solid black">
          <div class="col-8 border-black-x" />
          <div class="col-4 border-black-x row q-px-lg">
            <div class="col-12 row no-wrap">
              <div class="col-shrink ellipsis row no-wrap">If YES, give details:</div>
              <div class="col-grow ellipsis" style="border-bottom: thin solid black">
                {{ user?.personal_addt.localdetails }}
              </div>
            </div>
            <div class="col-12 q-pb-lg" />
          </div>
        </div>
      </div>
      <!--      endregion COLUMN 38 -->

      <!-- region COLUMN 39  -->
      <div class="col-12 column no-wrap">
        <div class="col-shrink row no-wrap">
          <div class="col-8 border-black column no-wrap" style="border-bottom: 0">
            <div class="col-4 row no-wrap">
              <div class="col-shrink q-px-sm text-right">39.</div>
              <div class="col q-pr-sm f-multiline f-field" style="padding-top: 0.3em">
                Have you acquired the status of an immigrant or permanent resident of another
                country?
              </div>
            </div>
          </div>
          <div class="col-4 border-black-x row no-wrap q-pl-lg">
            <q-checkbox
              v-for="(value, key) in {
                YES: user?.personal_addt.country == '1',
                NO: user?.personal_addt.country == '0' || user?.personal_addt.country == '0',
              }"
              :key="`choice1-${key}`"
              :label="key"
              class="col-6"
              size="sm"
              color="black"
              dense
              checked-icon="img:/f/check_box_24dp.png"
              unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
              :model-value="value"
            />
          </div>
        </div>
        <div class="col row no-wrap" style="border-bottom: thin solid black">
          <div class="col-8 border-black-x q-pl-lg row no-wrap items-center" />
          <div class="col-4 border-black-x row q-px-lg">
            <div class="col-12" style="max-height: 12px">If YES, give details (country):</div>
            <div class="col-12" style="border-bottom: thin solid black; height: 12px">
              {{ user?.personal_addt.countrydetails }}
            </div>
            <div class="col-12 q-pb-xs" />
          </div>
        </div>
      </div>
      <!-- endregion COLUMN 39  -->

      <!-- region COLUMN 40  -->
      <div class="col-12 column no-wrap">
        <div class="col row no-wrap">
          <div class="col-8 border-black column no-wrap" style="border-bottom: 0">
            <div class="col-4 row no-wrap">
              <div class="col-shrink q-px-sm text-right">40.</div>
              <div class="col q-pr-sm f-multiline f-field" style="line-height: 1.1em">
                Pursuant to: (a) Indigenous People's Act (RA 8371); (b) Magna Carta for Disabled
                Persons (RA 7277, as amended); and (c) Expanded Solo Parents Welfare Act (RA 11861),
                please answer the following items:
              </div>
            </div>
          </div>
          <div class="col-4 border-black column no-wrap" style="border-bottom: 0" />
        </div>

        <div class="col row no-wrap" style="max-height: 12px">
          <div class="col-8 border-black-x q-pl-lg row no-wrap items-center f-field">
            a. Are you a member of any indigenous group?
          </div>
          <div class="col-4 border-black-x row no-wrap q-pl-lg">
            <q-checkbox
              v-for="ans in ['YES', 'NO']"
              :key="`choice1-${ans}`"
              :label="ans"
              class="col-6"
              size="sm"
              color="black"
              dense
              checked-icon="img:/f/check_box_24dp.png"
              unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
              :model-value="user?.personal_addt.ip === ans"
            />
          </div>
        </div>
        <div class="col row no-wrap">
          <div class="col-8 border-black-x q-pl-lg row no-wrap items-center" />
          <div class="col-4 border-black-x row q-px-lg">
            <div class="col-12 row no-wrap">
              <div class="col-shrink ellipsis row no-wrap">If YES, please specify:</div>
              <div class="col" style="border-bottom: thin solid black">
                {{ user?.personal_addt.ipr }}
              </div>
            </div>
            <div class="col-12 q-pb-xs" />
          </div>
        </div>

        <div class="col row no-wrap">
          <div class="col-8 border-black-x q-pl-lg row no-wrap items-center f-field">
            b. Are you a person with disability?
          </div>
          <div class="col-4 border-black-x row no-wrap q-pl-lg">
            <q-checkbox
              v-for="ans in ['YES', 'NO']"
              :key="`choice2-${ans}`"
              :label="ans"
              class="col-6"
              size="sm"
              color="black"
              dense
              checked-icon="img:/f/check_box_24dp.png"
              unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
              :model-value="user?.personal_addt.pwd === ans"
            />
          </div>
        </div>
        <div class="col row no-wrap">
          <div class="col-8 border-black-x q-pl-lg row no-wrap items-center" />
          <div class="col-4 border-black-x row q-px-lg">
            <div class="col-12 row no-wrap">
              <div class="col-shrink ellipsis row no-wrap">If YES, please specify ID No:</div>
              <div class="col" style="border-bottom: thin solid black">
                {{ user?.personal_addt.pwd_id }}
              </div>
            </div>
            <div class="col-12 q-pb-xs" />
          </div>
        </div>

        <div class="col row no-wrap">
          <div class="col-8 border-black-x q-pl-lg row no-wrap items-center f-field">
            c. Are you a solo parent?
          </div>
          <div class="col-4 border-black-x row no-wrap q-pl-lg">
            <q-checkbox
              v-for="ans in ['YES', 'NO']"
              :key="`choice2-${ans}`"
              :label="ans"
              class="col-6"
              size="sm"
              color="black"
              dense
              checked-icon="img:/f/check_box_24dp.png"
              unchecked-icon="img:/f/check_box_outline_blank_24dp.png"
              :model-value="user?.personal_addt.solo_p === ans"
            />
          </div>
        </div>
        <div class="col row no-wrap" style="border-bottom: thin solid black">
          <div class="col-8 border-black-x q-pl-lg row no-wrap items-center" />
          <div class="col-4 border-black-x row q-px-lg">
            <div class="col-12 row no-wrap">
              <div class="col-shrink ellipsis row no-wrap">If YES, please specify ID No:</div>
              <div class="col-grow ellipsis" style="border-bottom: thin solid black">
                <!-- TODO implement ID No if YES -->
              </div>
            </div>
            <div class="col-12 q-pb-lg" />
          </div>
        </div>
      </div>
      <!-- endregion COLUMN 40  -->

      <div class="col-12 row no-wrap">
        <div class="col-8 column no-wrap">
          <!-- region COLUMN 41 -->
          <div class="col-shrink row border-black">
            <div class="col-12 row no-wrap border-black bg-grey-5">
              <div class="col-shrink text-right q-px-sm">41.</div>
              <div class="col-shrink">REFERENCES</div>
              <div class="col-grow text-negative">
                (Person not related by consanguinity or affinity to applicant (appointee)
              </div>
            </div>
            <div class="col-12 row no-wrap label-max-height">
              <div class="col-4 border-black row flex-center text-center">NAME</div>
              <div class="col-5 border-black row flex-center text-center">
                OFFICE/RESIDENTIAL ADDRESS
              </div>
              <div class="col-3 border-black row flex-center text-center" style="font-size: 8px">
                CONTACT NO. AND/OR EMAIL
              </div>
            </div>
            <!-- TODO implement databinding -->
            <div
              class="col-12 row no-wrap label-max-height"
              v-for="(item, n) in references.slice(0, MAX_MAIN.references)"
              :key="`mainRef${n}`"
            >
              <div class="col-4 border-black q-pl-xs text-uppercase">
                {{ item.name }}
              </div>
              <div
                class="col-5 border-black q-pl-xs text-uppercase f-multiline"
                style="padding-top: 0.3em"
              >
                {{ item.address }}
              </div>
              <div class="col-3 border-black row justify-center">
                {{ item.tel_no }}
              </div>
            </div>

            <template v-if="MAX_MAIN.references - references.length > 0">
              <div
                class="col-12 row no-wrap label-max-height"
                v-for="n in Math.max(
                  0,
                  MAX_MAIN.references - references.slice(0, MAX_MAIN.references).length,
                )"
                :key="`emptyMainRef${n}`"
              >
                <div v-if="n === 1" class="col-4 border-black text-italic f-field row flex-center">
                  {{
                    !references.slice(0, MAX_MAIN.references).length ? 'N/A' : '**NOTHING FOLLOWS**'
                  }}
                </div>
                <div v-else class="col-4 border-black" />
                <div class="col-5 border-black" />
                <div class="col-3 border-black" />
              </div>
            </template>
          </div>
          <!-- endregion COLUMN 41 -->

          <!-- region COLUMN 42 -->
          <div class="col border-black bg-grey-5 row no-wrap q-pr-md">
            <div class="col-shrink text-right q-px-sm">42.</div>
            <div class="col-grow q-px-md f-text-justify f-field" style="line-height: 1.1em">
              I declare under oath that I have personally accomplished this Personal Data Sheet
              which is a true, correct and complete statement pursuant to the provisions of
              pertinent laws, rules and regulations of the Republic of the Philippines. I authorize
              the agency head/authorized representative to verify/validate the contents stated
              herein. I agree that any misrepresentation made in this document and its attachments
              shall cause the filing of administrative/criminal case/s against me.
            </div>
          </div>
          <!-- endregion COLUMN 42 -->
        </div>

        <div class="col-4 border-black-x row flex-center q-py-sm">
          <div
            v-if="!idImageUrl"
            class="col-shrink border-black column no-wrap justify-evenly q-px-sm"
            style="font-size: xx-small; height: 45.7mm; width: 35.6mm"
          >
            <p class="text-center">
              ID picture taken within the last 6 months 4.5 cm. X 3.5 cm (passport size)
            </p>
            <p class="text-center">Computer generated or photocopied picture is not acceptable</p>
          </div>
          <div v-else class="column no-wrap" style="height: 45.7mm; width: 35.6mm">
            <q-img :src="idImageUrl" fit="cover" style="height: 38mm; width: 35.6mm" />
          </div>
        </div>
      </div>

      <div class="col-12 row no-wrap border-black-x">
        <div class="col-8 row no-wrap q-py-sm">
          <div class="col-6 row justify-center q-pl-sm items-stretch content-stretch full-height">
            <div class="col-12 column">
              <!-- Government ID HEADER -->
              <div
                class="col border-black q-pl-xs q-pb-sm bg-grey-5 f-field"
                style="height: 40px; min-height: 40px"
              >
                <div>
                  Government Issued ID
                  <span style="font-size: 8px">
                    (i.e. Passport, GSIS, SSS, PRC, <br />Driver's License, etc.)
                  </span>
                </div>

                <div class="text-italic" style="padding-bottom: 3px; line-height: 12px">
                  PLEASE INDICATE ID Number and Date of Issuance
                </div>
              </div>

              <!-- TODO databinding -->
              <div class="col row items-center no-wrap q-pl-xs border-black f-field">
                Government Issued ID:
              </div>

              <div class="col row items-center no-wrap q-pl-xs border-black f-field">
                ID/License/Passport No.:
              </div>

              <div class="col row items-center no-wrap q-pl-xs border-black f-field">
                Date/Place of Issuance:
              </div>
            </div>
          </div>

          <div class="col-6 row justify-end q-pl-sm items-stretch content-stretch full-height">
            <div class="col-12 column no-wrap reverse">
              <div class="col-shrink text-center bg-grey-5 border-black" style="height: 16px">
                Date Accomplished
              </div>

              <div class="col-shrink text-center border-black" style="height: 16px"></div>

              <div class="col-shrink text-center bg-grey-5 border-black" style="height: 16px">
                Signature (Sign inside the box)
              </div>

              <div class="col-grow border-black"></div>
            </div>
          </div>
        </div>

        <div class="col-4 row flex-center q-py-sm">
          <div class="col-7 column no-wrap reverse">
            <div class="col-shrink text-center border-black" style="height: 16px">
              Right Thumbmark
            </div>

            <div class="col-grow border-black" style="height: 100px"></div>
          </div>
        </div>
      </div>

      <div class="col-12 column no-wrap border-black">
        <div class="col-shrink row no-wrap justify-center q-py-sm f-field">
          <div class="col-shrink">SUBSCRIBED AND SWORN to before me this</div>
          <div
            class="col-shrink q-py-xs"
            style="border-bottom: thin solid black; min-width: 100px"
          ></div>
          <div class="col-shrink">
            , affiant exhibiting his/her validly issued government ID as indicated above.
          </div>
        </div>
        <div class="col-grow row no-wrap flex-center q-pt-sm q-pb-md">
          <div class="col-4 column no-wrap reverse">
            <div class="col-shrink text-center border-black" style="height: 16px">
              Person Administering Oath
            </div>
            <div class="col-grow border-black" style="height: 100px" />
          </div>
        </div>
      </div>

      <div class="col-12 row reverse text-italic text-weight-light q-pt-xs">
        CS FORM 212 (Revised 2026), Page 4 of {{ pages.length }}
      </div>
    </div>
    <!-- endregion PAGE 4 -->

    <!-- region PAGE INTERVENTIONS -->
    <div
      class="col-12 row q-px-md q-pt-xl"
      v-if="!!extraInterventions.length"
      style="aspect-ratio: 1/1.52"
    >
      <div
        class="col-12 bg-grey-6 border-black text-weight-bold text-italic q-pl-xs text-weight-bold text-italic"
        style="font-size: small"
      >
        LEARNING AND DEVELOPMENT (L&D) INTERVENTIONS/TRAINING PROGRAMS ATTENDED (Continuation)
      </div>

      <div class="col-12 row bg-grey-5">
        <div class="col row border-black label-max-width">
          <div class="col-shrink q-py-sm q-pl-sm text-right">30.</div>
          <div class="col row items-center text-left q-py-sm q-px-xs text-center f-multiline">
            TITLE OF LEARNING AND DEVELOPMENT INTERVENTIONS/TRAINING PROGRAMS<br />(Write in full)
          </div>
        </div>
        <div class="col-2 row text-center f-multiline">
          <div class="col-12 border-black row flex-center q-py-sm q-px-xs text-center f-multiline">
            INCLUSIVE DATES<br />(dd/mm/yyyy)
          </div>
          <div class="col-6 border-black q-py-xs text-center">From</div>
          <div class="col-6 border-black q-py-xs text-center">To</div>
        </div>
        <div
          class="col-1 border-black column flex-center text-center f-multiline"
          style="max-width: 40px"
        >
          NO. OF HOURS
        </div>
        <div class="col-1 border-black column flex-center text-center f-multiline">
          Type of LD<br />(Managerial / Supervisory / Technical / etc)
        </div>
        <div class="col-3 border-black column flex-center text-center f-multiline">
          CONDUCTED/SPONSORED BY<br />(Write in full)
        </div>
      </div>

      <div
        v-for="(item, n) in extraInterventions"
        class="col-12 row label-max-height text-uppercase"
        :key="`extraTrain${n}`"
      >
        <div class="col row border-black label-max-width">
          <div
            class="col-shrink row items-center text-left q-px-xs f-field f-multiline"
            :style="`font-size: ${measure(item.training_name)}px`"
          >
            {{ item['training_name'] }}
          </div>
        </div>
        <div class="col-2 row f-multiline">
          <div class="col-6 border-black q-py-xs text-center">
            {{ createDate(item['date_from']).str }}
          </div>
          <div class="col-6 border-black q-py-xs text-center">
            {{ createDate(item['date_to']).str }}
          </div>
        </div>
        <div
          class="col-1 border-black column justify-center text-right q-pr-xs f-multiline"
          style="max-width: 40px"
        >
          {{ item['num_hours'] }}
        </div>
        <div class="col-1 border-black column flex-center text-center f-multiline">
          {{ item['type'] }}
        </div>
        <div
          class="col-3 border-black row items-center text-left q-px-xs f-field f-multiline"
          :style="`font-size: ${measure(item.conductor, 60, 90)}px`"
        >
          {{ item['conductor'] }}
        </div>
      </div>

      <template v-if="MAX_EXTRA.interventions - extraInterventions.length > 0">
        <div
          v-for="n in Math.max(0, MAX_EXTRA.interventions - extraInterventions.length)"
          class="col-12 row label-max-height"
          :key="`emptyExtraTrain${n}`"
        >
          <div class="col row border-black label-max-width">
            <div class="col row flex-center q-py-sm q-px-xs f-field text-center f-multiline">
              {{ n === 1 ? 'N/A' : '' }}
            </div>
          </div>
          <div class="col-2 row f-multiline">
            <div class="col-6 border-black q-py-xs text-center f-field">
              {{ n === 1 ? 'N/A' : '' }}
            </div>
            <div class="col-6 border-black q-py-xs text-center f-field">
              {{ n === 1 ? 'N/A' : '' }}
            </div>
          </div>
          <div
            class="col-1 border-black column flex-center text-center f-multiline f-field"
            style="max-width: 40px"
          >
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col-1 border-black column flex-center text-center f-multiline f-field">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col-3 border-black column flex-center text-center f-multiline f-field">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
        </div>
      </template>

      <div class="col-12 row no-wrap border-black label-max-height">
        <div
          class="col-shrink border-black label-max-width row no-wrap flex-center text-weight-bold"
          style="font-size: small"
        >
          SIGNATURE
        </div>
        <div class="col" style="max-width: 120px" />
        <div class="col-grow" />
        <div
          class="col-1 border-black row no-wrap flex-center text-weight-bold"
          style="font-size: small"
        >
          DATE
        </div>
        <div class="col" style="max-width: 80px" />
        <div class="col-1" style="max-width: 62px" />
        <div class="col" style="max-width: 120px" />
      </div>

      <div class="col-12 row reverse text-italic text-weight-light q-pt-xs">
        CS FORM 212 (Revised 2026)
      </div>
    </div>
    <!-- endregion PAGE INTERVENTIONS -->

    <!-- region PAGE EXPERIENCES -->
    <div
      class="col-12 row q-px-md q-pt-xl"
      v-if="mergedExperiences.length > MAX_MAIN.experiences"
      style="aspect-ratio: 1/1.52"
    >
      <div
        class="col-12 bg-grey-6 border-black text-weight-bold text-italic q-pl-xs column no-wrap"
        style="max-height: 30px"
      >
        <div class="col" style="font-size: small">WORK EXPERIENCE (Continuation)</div>
        <div class="col">
          (Include private employment. Start from your recent work) Description of duties should be
          indicated in the attached Work Experience sheet.
        </div>
      </div>

      <div class="col-12 row no-wrap bg-grey-5" style="max-height: 50px">
        <div class="col-shrink column no-wrap label-max-width">
          <div class="col-6 border-black row no-wrap">
            <div class="col-shrink q-py-sm q-pl-sm text-right">28.</div>
            <div class="col-grow q-py-sm q-px-xs f-multiline">
              INCLUSIVE DATES<br />(dd/mm/yyyy)
            </div>
          </div>
          <div class="col-6 row no-wrap">
            <div class="col-6 border-black q-py-xs text-center">From</div>
            <div class="col-6 border-black q-py-xs text-center">To</div>
          </div>
        </div>
        <div class="col border-black row no-wrap flex-center text-center f-multiline">
          POSITION TITLE<br />(Write in full / Do not abbreviate)
        </div>
        <div class="col border-black row no-wrap flex-center text-center f-multiline">
          DEPARTMENT / AGENCY / OFFICE / COMPANY<br />(Write in full / Do not abbreviate)
        </div>
        <div class="col-1 border-black row no-wrap flex-center text-center f-multiline">
          MONTHLY SALARY
        </div>
        <div class="col border-black row no-wrap flex-center text-center f-multiline">
          SALARY/JOB/PAY GRADE<br />(if applicable)<br />& STEP (Format "00-0")<br />INCREMENT
        </div>
        <div
          class="col border-black row no-wrap flex-center text-center f-multiline"
          style="max-width: 80px"
        >
          STATUS OF<br />APPOINTMENT
        </div>
        <div class="col-1 border-black row no-wrap flex-center text-center f-multiline">
          GOV'T<br />SERVICE<br />(Y/N)
        </div>
      </div>

      <div
        v-for="(item, n) in []"
        class="col-12 row no-wrap label-max-height text-uppercase"
        :key="`extraExp${n}`"
      >
        <div class="col-shrink row label-max-width">
          <div class="col-6 border-black row flex-center">
            {{ createDate(item['date_from']).str }}
          </div>
          <div class="col-6 border-black row flex-center">
            {{
              String(item['date_to'] ?? '')
                .toLowerCase()
                .includes('current')
                ? 'PRESENT'
                : createDate(item['date_to']).str
            }}
          </div>
        </div>
        <div
          class="col border-black flex flex-center text-center f-multiline"
          :style="`font-size:${measure(item.position, 40, 65)}px`"
        >
          {{ item['position'] }}
        </div>
        <div
          class="col border-black column flex-center text-center f-multiline"
          :style="`font-size:${measure(item.company, 50, 75)}px`"
        >
          {{ item['company'] }}
        </div>
        <div class="col-1 border-black row items-center justify-end text-right q-pr-xs">
          {{ formatMoney(item['salary']) }}
        </div>
        <div class="col border-black column flex-center text-center f-multiline">
          {{ item['grade'] }}
        </div>
        <div
          class="col border-black column flex-center text-center f-multiline"
          style="max-width: 80px"
        >
          {{ item['status'] }}
        </div>
        <div class="col-1 border-black column flex-center text-center f-multiline">
          {{ String(item['is_government'] ?? '').charAt(0) }}
        </div>
      </div>

      <template v-if="MAX_EXTRA.experiences - [].length > 0">
        <div
          v-for="n in Math.max(0, MAX_EXTRA.experiences - [].length)"
          class="col-12 row no-wrap label-max-height"
          :key="`emptyExtraExp${n}`"
        >
          <div class="col-shrink row no-wrap label-max-width">
            <div class="col-6 border-black row flex-center">
              {{ n === 1 ? 'N/A' : '' }}
            </div>
            <div class="col-6 border-black row flex-center">
              {{ n === 1 ? 'N/A' : '' }}
            </div>
          </div>
          <div class="col border-black f-multiline row flex-center">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col border-black f-multiline row flex-center">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col-1 border-black row flex-center">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col border-black f-multiline row flex-center">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col border-black f-multiline row flex-center" style="max-width: 80px">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col-1 border-black f-multiline row flex-center">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
        </div>
      </template>

      <div class="col-12 row no-wrap border-black label-max-height">
        <div
          class="col-shrink border-black label-max-width row no-wrap flex-center text-weight-bold"
          style="font-size: small"
        >
          SIGNATURE
        </div>
        <div class="col" style="max-width: 120px" />
        <div class="col-grow" />
        <div
          class="col-1 border-black row no-wrap flex-center text-weight-bold"
          style="font-size: small"
        >
          DATE
        </div>
        <div class="col" style="max-width: 80px" />
        <div class="col-1" style="max-width: 62px" />
        <div class="col" style="max-width: 120px" />
      </div>

      <div class="col-12 row reverse text-italic text-weight-light q-pt-xs">
        CS FORM 212 (Revised 2026)
      </div>
    </div>
    <!-- endregion PAGE EXPERIENCES -->

    <!-- region PAGE SPOUSE -->
    <div
      class="col-12 row q-px-md q-pt-xl"
      v-if="!!extraSpouseDetails.length || !!extraChildren.length"
      style="aspect-ratio: 1/1.52"
    >
      <div
        class="col-12 bg-grey-6 border-black text-weight-bold text-italic q-pl-xs"
        style="font-size: small"
      >
        FAMILY BACKGROUND (Continuation)
      </div>

      <!-- Header -->
      <div class="col-12 row no-wrap bg-grey-5 text-center f-multiline" style="max-height: 42px">
        <!-- Spouse info group -->
        <div class="col border-black flex flex-center">Spouse's Surname</div>
        <div class="col border-black flex flex-center">Middle child_name</div>
        <div class="col border-black flex flex-center">First child_name</div>
        <div class="col border-black flex flex-center">child_name Extension<br />(Jr., Sr.)</div>
        <div class="col border-black flex flex-center">Occupation</div>
        <div class="col border-black flex flex-center">Employer/<br />Business child_name</div>
        <div class="col border-black flex flex-center">Business Address</div>
        <div class="col border-black flex flex-center">Telephone No.</div>

        <!-- Children info group -->
        <div class="col border-black flex flex-center" style="border-left: 3px solid black">
          child_name of Children<br />(Write full name and list all)
        </div>
        <div class="col border-black flex flex-center">Date of Birth<br />(dd/mm/yyyy)</div>
      </div>

      <!-- Get the max rows needed -->
      <template
        v-for="n in Math.max(extraSpouseDetails.length, extraChildren.length, 1)"
        :key="`row${n}`"
      >
        <div class="col-12 row no-wrap label-max-height text-uppercase">
          <!-- SPOUSE DATA -->
          <template v-if="n <= extraSpouseDetails.length">
            <div
              class="col border-black row no-wrap flex-center text-center f-field f-multiline q-pl-xs"
            >
              {{ extraSpouseDetails[n - 1]['spouse_surname'] || 'N/A' }}
            </div>
            <div
              class="col border-black row no-wrap flex-center text-center f-field f-multiline q-pl-xs"
            >
              {{ extraSpouseDetails[n - 1]['spouse_middlename'] || 'N/A' }}
            </div>
            <div
              class="col border-black row no-wrap flex-center text-center f-field f-multiline q-pl-xs"
            >
              {{ extraSpouseDetails[n - 1]['spouse_firstname'] || 'N/A' }}
            </div>
            <div class="col border-black row no-wrap flex-center text-center f-field q-pl-xs">
              {{ extraSpouseDetails[n - 1]['SpouseNameExt'] ?? 'N/A' }}
            </div>
            <div
              class="col border-black row no-wrap flex-center text-center f-field f-multiline q-pl-xs"
            >
              {{ extraSpouseDetails[n - 1]['Occupation'] || 'N/A' }}
            </div>
            <div
              class="col border-black row no-wrap flex-center text-center f-field f-multiline q-pl-xs"
            >
              {{ extraSpouseDetails[n - 1]['SpouseEmployer'] || 'N/A' }}
            </div>
            <div
              class="col border-black row no-wrap flex-center text-center f-field f-multiline q-pl-xs"
            >
              {{ extraSpouseDetails[n - 1]['SpouseEmpAddress'] || 'N/A' }}
            </div>
            <div class="col border-black row no-wrap flex-center text-center f-field q-pl-xs">
              {{ extraSpouseDetails[n - 1]['SpouseEmpTel'] || 'N/A' }}
            </div>
          </template>

          <!-- Empty spouse columns - all show N/A -->
          <template v-else>
            <div
              class="col border-black row no-wrap flex-center text-center f-field"
              style="border-top: 0"
            >
              N/A
            </div>
            <div
              class="col border-black row no-wrap flex-center text-center f-field"
              style="border-top: 0"
            >
              N/A
            </div>
            <div
              class="col border-black row no-wrap flex-center text-center f-field"
              style="border-top: 0"
            >
              N/A
            </div>
            <div
              class="col border-black row no-wrap flex-center text-center f-field"
              style="border-top: 0"
            >
              N/A
            </div>
            <div
              class="col border-black row no-wrap flex-center text-center f-field"
              style="border-top: 0"
            >
              N/A
            </div>
            <div
              class="col border-black row no-wrap flex-center text-center f-field"
              style="border-top: 0"
            >
              N/A
            </div>
            <div
              class="col border-black row no-wrap flex-center text-center f-field"
              style="border-top: 0"
            >
              N/A
            </div>
            <div
              class="col border-black row no-wrap flex-center text-center f-field"
              style="border-top: 0"
            >
              N/A
            </div>
          </template>

          <!-- CHILDREN DATA -->
          <template v-if="n <= extraChildren.length">
            <div
              class="col border-black row no-wrap flex-center text-center f-field f-multiline q-pl-xs"
              style="border-left: 3px solid black"
            >
              {{ extraChildren[n - 1]['child_name'] || 'N/A' }}
            </div>
            <div class="col border-black row no-wrap flex-center text-center f-field q-pl-xs">
              {{
                extraChildren[n - 1]['birthdate']
                  ? createDate(extraChildren[n - 1]['birthdate']).str
                  : 'N/A'
              }}
            </div>
          </template>

          <!-- Empty children columns - all show N/A -->
          <template v-else>
            <div
              class="col border-black row no-wrap flex-center text-center f-field"
              style="border-left: 3px solid black; border-top: 0"
            >
              N/A
            </div>
            <div
              class="col border-black row no-wrap flex-center text-center f-field"
              style="border-top: 0"
            >
              N/A
            </div>
          </template>
        </div>
      </template>

      <!-- Signature row -->
      <div class="col-12 row no-wrap border-black label-max-height">
        <div
          class="col-shrink border-black label-max-width row no-wrap flex-center text-weight-bold"
          style="font-size: small"
        >
          SIGNATURE
        </div>
        <div class="col" style="max-width: 120px" />
        <div class="col-grow" />
        <div
          class="col-1 border-black row no-wrap flex-center text-weight-bold"
          style="font-size: small"
        >
          DATE
        </div>
        <div class="col" style="max-width: 80px" />
        <div class="col-1" style="max-width: 62px" />
        <div class="col" style="max-width: 120px" />
      </div>

      <div class="col-12 row reverse text-italic text-weight-light q-pt-xs">
        CS FORM 212 (Revised 2026)
      </div>
    </div>
    <!-- endregion PAGE SPOUSE -->

    <!-- region PAGE EDUCATION -->
    <div
      class="col-12 row q-px-md q-pt-xl"
      v-if="processedEducation.extra.length > 0"
      style="aspect-ratio: 1/1.52"
    >
      <div
        class="col-12 bg-grey-6 border-black text-weight-bold text-italic q-pl-xs text-weight-bold text-italic"
        style="font-size: small"
      >
        EDUCATIONAL BACKGROUND (Continuation)
      </div>

      <div class="col-12 row bg-grey-5" style="max-height: 42px">
        <div class="col-shrink row border-black label-max-width">
          <div class="col-shrink q-py-sm q-pl-sm text-right">26.</div>
          <div class="col-grow text-left q-py-sm q-pl-sm">LEVEL</div>
        </div>
        <div class="col border-black flex flex-center" style="max-width: 120px">NAME OF SCHOOL</div>
        <div class="col-grow border-black column flex-center text-center f-multiline">
          BASIC EDUCATION/DEGREE/COURSE<br />(Write in full)
        </div>
        <div class="col-1 row">
          <div class="col-12 border-black text-center f-multiline q-py-xs">
            PERIOD OF ATTENDANCE
          </div>
          <div class="col-6 border-black text-center">From</div>
          <div class="col-6 border-black text-center">To</div>
        </div>
        <div
          class="col border-black column flex-center text-center f-multiline"
          style="max-width: 80px"
        >
          HIGHEST LEVEL<br />/UNITS EARNED<br />(if not graduated)
        </div>
        <div
          class="col-1 border-black column flex-center text-center f-multiline"
          style="max-width: 62px"
        >
          YEAR GRADUATED
        </div>
        <div
          class="col border-black column flex-center text-center f-multiline"
          style="max-width: 120px"
        >
          SCHOLARSHIP/ACADEMIC<br />HONORS RECEIVED
        </div>
      </div>

      <div
        v-for="(item, n) in processedEducation.extra"
        class="col-12 row no-wrap label-max-height text-uppercase"
        :key="`extraEduc${n}`"
      >
        <div class="col-shrink border-black label-max-width f-field row items-center q-pl-sm">
          {{ normalizeEducationLevel(item['education']) }}
        </div>
        <div
          class="col border-black row no-wrap flex-center text-center f-multiline"
          :style="`max-width: 120px; font-size:${measure(item.school, 30, 45)}px`"
        >
          {{ item['school'] }}
        </div>
        <div
          class="col border-black row no-wrap flex-center text-center f-multiline f-field"
          :style="`font-size:${measure(item.degree, 40, 55)}px`"
        >
          {{ item['degree'] }}
        </div>
        <div class="col-1 row no-wrap">
          <div
            class="col-6 label-max-height border-black row no-wrap flex-center text-center f-field"
          >
            {{ String(item['date_attended'] ?? '').slice(0, 4) }}
          </div>
          <div
            class="col-6 label-max-height border-black row no-wrap flex-center text-center f-field"
          >
            {{ String(item['date_attended'] ?? '').slice(-4) }}
          </div>
        </div>
        <div class="col border-black row no-wrap flex-center f-field" style="max-width: 80px">
          {{ item['graduated'] === 'YES' ? 'N/A' : item['num_units'] }}
        </div>
        <div
          class="col-1 border-black row no-wrap flex-center text-center f-field"
          style="max-width: 62px"
        >
          {{ item['graduated'] === 'YES' ? 'N/A' : String(item['date_attended'] ?? '').slice(-4) }}
        </div>
        <div
          class="col border-black row no-wrap flex-center text-center f-field"
          style="max-width: 120px"
        >
          {{ !item['honors'] ? 'N/A' : item['honors'] }}
        </div>
      </div>

      <template v-if="MAX_EXTRA.education - processedEducation.extra.length > 0">
        <div
          v-for="n in Math.max(0, MAX_EXTRA.education - processedEducation.extra.length)"
          :key="`emptyExtraEduc${n}`"
          class="col-12 row no-wrap label-max-height"
        >
          <div
            class="col-shrink border-black label-max-width f-field row flex-center text-uppercase"
          >
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col border-black row flex-center" style="max-width: 120px">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col-grow border-black row flex-center">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col-1 row no-wrap">
            <div class="col-6 border-black row flex-center">
              {{ n === 1 ? 'N/A' : '' }}
            </div>
            <div class="col-6 border-black row flex-center">
              {{ n === 1 ? 'N/A' : '' }}
            </div>
          </div>
          <div class="col border-black row flex-center" style="max-width: 80px">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col-1 border-black row flex-center" style="max-width: 62px">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col border-black row flex-center" style="max-width: 120px">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
        </div>
      </template>

      <div class="col-12 row no-wrap border-black label-max-height">
        <div
          class="col-shrink border-black label-max-width row no-wrap flex-center text-weight-bold"
          style="font-size: small"
        >
          SIGNATURE
        </div>
        <div class="col" style="max-width: 120px" />
        <div class="col-grow" />
        <div
          class="col-1 border-black row no-wrap flex-center text-weight-bold"
          style="font-size: small"
        >
          DATE
        </div>
        <div class="col" style="max-width: 80px" />
        <div class="col-1" style="max-width: 62px" />
        <div class="col" style="max-width: 120px" />
      </div>

      <div class="col-12 row reverse text-italic text-weight-light q-pt-xs">
        CS FORM 212 (Revised 2026)
      </div>
    </div>
    <!-- endregion PAGE EDUCATION -->

    <!-- region PAGE ELIGIBILITIES -->
    <div
      class="col-12 row q-px-md q-pt-lg"
      v-if="!!extraEligibilities.length"
      style="aspect-ratio: 1/1.52"
    >
      <div
        class="col-12 bg-grey-6 border-black text-weight-bold text-italic q-pl-xs text-weight-bold text-italic"
        style="font-size: small"
      >
        CIVIL SERVICE ELIGIBILITY (Continuation)
      </div>

      <div class="col-12 row no-wrap bg-grey-5" style="max-height: 42px">
        <div class="col-5 row no-wrap border-black label-max-width">
          <div class="col-shrink q-pt-xs q-pl-sm text-right">27.</div>
          <div class="col-grow text-left q-py-sm q-px-xs text-center f-multiline">
            CAREER SERVICE / RA 1080 (BOARD/BAR)<br />UNDER SPECIAL LAWS / CES / CSEE<br />BARANGAY
            ELIGIBILITY / DRIVER'S LICENSE
          </div>
        </div>
        <div class="col-1 border-black row flex-center text-center f-multiline">
          RATING<br />(if applicable)
        </div>
        <div
          class="col border-black row flex-center text-center f-multiline"
          style="max-width: 80px"
        >
          DATE OF EXAMINATION /<br />CONFERMENT
        </div>
        <div class="col border-black row flex-center text-center f-multiline">
          PLACE OF EXAMINATION / CONFERMENT
        </div>
        <div class="col-2 column no-wrap">
          <div class="col border-black text-center f-multiline q-py-xs">
            LICENSE (if applicable)
          </div>
          <div class="col-6 row no-wrap">
            <div class="col-6 border-black q-py-xs text-center">NUMBER</div>
            <div class="col-6 border-black row flex-center f-multiline">Date of<br />Validity</div>
          </div>
        </div>
      </div>

      <div
        v-for="(item, n) in extraEligibilities"
        class="col-12 row no-wrap label-max-height text-uppercase"
        :key="`extraEligi${n}`"
      >
        <div class="col-5 row no-wrap border-black label-max-width q-pl-xs">
          {{ item['service'] }}
        </div>
        <div class="col-1 border-black row flex-center text-center f-multiline">
          {{ parseFloat(item['rates'])?.toFixed(2) }}
        </div>
        <div
          class="col border-black row flex-center text-center f-multiline"
          style="max-width: 80px"
        >
          {{ createDate(item['dates']).str }}
        </div>
        <div
          class="col border-black row flex-center text-center f-multiline"
          :style="`font-size:${measure(item.place, 60, 90)}px`"
        >
          {{ item['place'] }}
        </div>
        <div class="col-2 row no-wrap">
          <div class="col-6 border-black q-py-xs text-center">
            {{ !item['license_no'] ? 'N/A' : item['license_no'] }}
          </div>
          <div class="col-6 border-black q-py-xs text-center f-multiline">
            {{ !item['license_date'] ? 'N/A' : createDate(item['license_date']).str }}
          </div>
        </div>
      </div>

      <template v-if="MAX_EXTRA.eligibilities - extraEligibilities.length > 0">
        <div
          v-for="n in Math.max(0, MAX_EXTRA.eligibilities - extraEligibilities.length)"
          class="col-12 row no-wrap label-max-height"
          :key="`emptyExtraEligi${n}`"
        >
          <div
            class="col-5 row items-center border-black label-max-width f-multiline q-pl-xs f-field row flex-center"
          >
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col-1 border-black f-multiline row flex-center">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col border-black f-multiline row flex-center" style="max-width: 80px">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col border-black row flex-center">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col-2 row no-wrap">
            <div class="col-6 border-black row flex-center">
              {{ n === 1 ? 'N/A' : '' }}
            </div>
            <div class="col-6 border-black row flex-center">
              {{ n === 1 ? 'N/A' : '' }}
            </div>
          </div>
        </div>
      </template>

      <div class="col-12 row no-wrap border-black label-max-height">
        <div
          class="col-shrink border-black label-max-width row no-wrap flex-center text-weight-bold"
          style="font-size: small"
        >
          SIGNATURE
        </div>
        <div class="col" style="max-width: 120px" />
        <div class="col-grow" />
        <div
          class="col-1 border-black row no-wrap flex-center text-weight-bold"
          style="font-size: small"
        >
          DATE
        </div>
        <div class="col" style="max-width: 80px" />
        <div class="col-1" style="max-width: 62px" />
        <div class="col" style="max-width: 120px" />
      </div>

      <div class="col-12 row reverse text-italic text-weight-light q-py-xs">
        CS FORM 212 (Revised 2026)
      </div>
    </div>
    <!-- endregion PAGE ELIGIBILITIES -->

    <!-- region PAGE VOLUNTEERINGS -->
    <div
      class="col-12 row q-px-md q-pt-lg"
      v-if="!!extraVolunteerings.length"
      style="aspect-ratio: 1/1.52"
    >
      <div
        class="col-12 bg-grey-6 border-black text-weight-bold text-italic q-pl-xs text-weight-bold text-italic"
        style="font-size: small"
      >
        VOLUNTARY WORK OR INVOLVEMENT IN CIVIC / NON-GOVERNMENT / PEOPLE / VOLUNTARY ORGANIZATION/S
        (Continuation)
      </div>

      <div class="col-12 row no-wrap bg-grey-5">
        <div class="col row q-pl-xs border-black label-max-width">
          <div class="col-shrink q-py-sm q-pl-sm text-right">29.</div>
          <div class="col-grow row items-center text-left q-py-sm q-px-xs text-center f-multiline">
            NAME & ADDRESS OF ORGANIZATION<br />(Write in full)
          </div>
        </div>
        <div class="col-2 row flex-center text-center f-multiline">
          <div class="col-12 border-black row flex-center q-py-sm q-px-xs text-center f-multiline">
            INCLUSIVE DATES<br />(dd/mm/yyyy)
          </div>
          <div class="col-6 border-black q-py-xs text-center">From</div>
          <div class="col-6 border-black q-py-xs text-center">To</div>
        </div>
        <div class="col-1 border-black column flex-center text-center f-multiline">
          NUMBER OF HOURS
        </div>
        <div class="col border-black row items-center q-pl-xs f-multiline">
          POSITION / NATURE OF WORK
        </div>
      </div>

      <div
        v-for="(item, n) in extraVolunteerings"
        class="col-12 row no-wrap label-max-height text-uppercase"
        :key="`extraVolunt${n}`"
      >
        <div class="col q-pl-xs border-black label-max-width row items-center f-multiline">
          {{ item['org_name'] }}
        </div>
        <div class="col-2 row text-center">
          <div class="col-6 border-black q-py-xs text-center">
            {{ createDate(item['date_from']).str }}
          </div>
          <div class="col-6 border-black q-py-xs text-center">
            {{ createDate(item['date_to']).str }}
          </div>
        </div>
        <div class="col-1 border-black column flex-center text-center f-multiline">
          {{ !item['no_hours'] ? 'N/A' : item['no_hours'] }}
        </div>
        <div
          class="col border-black row items-center q-pl-xs f-multiline"
          :style="`font-size:${measure(item.org_position, 90, 120)}px`"
        >
          {{ item['org_position'] }}
        </div>
      </div>

      <template v-if="MAX_EXTRA.volunteerings - extraVolunteerings.length > 0">
        <div
          v-for="n in Math.max(0, MAX_EXTRA.volunteerings - extraVolunteerings.length)"
          class="col-12 row no-wrap label-max-height"
          :key="`emptyExtraVolunt${n}`"
        >
          <div class="col q-pl-xs border-black label-max-width row flex-center">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col-2 row">
            <div class="col-6 border-black q-py-xs text-center">
              {{ n === 1 ? 'N/A' : '' }}
            </div>
            <div class="col-6 border-black q-py-xs text-center">
              {{ n === 1 ? 'N/A' : '' }}
            </div>
          </div>
          <div class="col-1 border-black column flex-center">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
          <div class="col border-black row item-center q-pl-xs">
            {{ n === 1 ? 'N/A' : '' }}
          </div>
        </div>
      </template>

      <div class="col-12 row no-wrap border-black label-max-height">
        <div
          class="col-shrink border-black label-max-width row no-wrap flex-center text-weight-bold"
          style="font-size: small"
        >
          SIGNATURE
        </div>
        <div class="col" style="max-width: 120px" />
        <div class="col-grow" />
        <div
          class="col-1 border-black row no-wrap flex-center text-weight-bold"
          style="font-size: small"
        >
          DATE
        </div>
        <div class="col" style="max-width: 80px" />
        <div class="col-1" style="max-width: 62px" />
        <div class="col" style="max-width: 120px" />
      </div>

      <div class="col-12 row reverse text-italic text-weight-light q-pt-xs">
        CS FORM 212 (Revised 2026)
      </div>
    </div>
    <!-- endregion PAGE VOLUNTEERINGS -->

    <!-- region PAGE OTHER INFO -->
    <div
      class="col-12 row q-px-md q-pt-lg"
      v-if="!!extraSkills.length || !!extraNonAcademic.length || !!extraOrganizations.length"
      style="aspect-ratio: 1/1.52"
    >
      <div
        class="col-12 bg-grey-6 border-black text-weight-bold text-italic q-pl-xs"
        style="font-size: small"
      >
        OTHER INFORMATION (Continuation)
      </div>

      <div class="col-12 row no-wrap bg-grey-5">
        <div class="col-3 border-black q-pl-xs q-py-xs">31. SPECIAL SKILLS and HOBBIES</div>
        <div class="col border-black q-pl-xs q-py-xs f-multiline">
          32. NON-ACADEMIC DISTINCTIONS / RECOGNITION<br />(Write in full)
        </div>
        <div class="col-3 border-black q-pl-xs q-py-xs f-multiline">
          33. MEMBERSHIP IN ASSOCIATION / ORGANIZATION<br />(Write in full)
        </div>
      </div>

      <div class="col-12 row no-wrap">
        <!-- Skills column -->
        <div class="col-3 column no-wrap">
          <div
            v-for="(item, n) in extraSkills"
            class="col-shrink row items-center border-black label-max-height f-field f-multiline text-uppercase q-pl-xs"
            :style="`font-size:${measure(item.skill_name, 50, 75)}px`"
            :key="`extraSkills${n}`"
          >
            {{ item.skill_name }}
          </div>
          <div
            v-for="n in Math.max(0, MAX_EXTRA.otherInfo - extraSkills.length)"
            :key="`emptyExtraSkills${n}`"
            class="col-shrink border-black label-max-height row flex-center f-field"
          >
            {{ n === 1 ? 'N/A' : '' }}
          </div>
        </div>

        <!-- Non-Academic column -->
        <div class="col column no-wrap">
          <div
            v-for="(item, n) in extraNonAcademic"
            class="col-shrink row items-center border-black label-max-height f-field f-multiline text-uppercase q-pl-xs"
            :style="`font-size:${measure(item.non_academic_name, 125, 170)}px`"
            :key="`extraNonAcademic${n}`"
          >
            {{ item.non_academic_name }}
          </div>
          <div
            v-for="n in Math.max(0, MAX_EXTRA.otherInfo - extraNonAcademic.length)"
            :key="`emptyExtraNonAcademic${n}`"
            class="col-shrink border-black label-max-height row flex-center f-field"
          >
            {{ n === 1 ? 'N/A' : '' }}
          </div>
        </div>

        <!-- Organizations column -->
        <div class="col-3 column no-wrap">
          <div
            v-for="(item, n) in extraOrganizations"
            class="col-shrink border-black row items-center label-max-height f-multiline text-uppercase q-pl-xs"
            :style="`font-size:${measure(item.org_name, 50, 75)}px`"
            :key="`extraOrganizations${n}`"
          >
            {{ item['org_name'] }}
          </div>
          <div
            v-for="n in Math.max(0, MAX_EXTRA.otherInfo - extraOrganizations.length)"
            :key="`emptyExtraOrganizations${n}`"
            class="col-shrink border-black label-max-height row flex-center f-field"
          >
            {{ n === 1 ? 'N/A' : '' }}
          </div>
        </div>
      </div>

      <div class="col-12 row no-wrap border-black label-max-height">
        <div
          class="col-shrink border-black label-max-width row no-wrap flex-center text-weight-bold"
          style="font-size: small"
        >
          SIGNATURE
        </div>
        <div class="col" style="max-width: 120px" />
        <div class="col-grow" />
        <div
          class="col-1 border-black row no-wrap flex-center text-weight-bold"
          style="font-size: small"
        >
          DATE
        </div>
        <div class="col" style="max-width: 80px" />
        <div class="col-1" style="max-width: 62px" />
        <div class="col" style="max-width: 120px" />
      </div>

      <div class="col-12 row reverse text-italic text-weight-light q-pt-xs">
        CS FORM 212 (Revised 2026)
      </div>
    </div>
    <!-- endregion PAGE OTHER INFO -->
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted } from 'vue'
// import { useRoute } from 'vue-router'
import { usePdsStore } from '@/stores/pdsStore'
import { createDate, splitArray } from '@/utils/pdsHelpers'
import { API_BASE_URL } from '@/boot/api'
import { date } from 'quasar'

const props = defineProps({
  recordId: {
    type: [String, Number],
    required: false,
  },
  skipFetch: {
    type: Boolean,
    default: false,
  },
})

const pdsStore = usePdsStore()
// const route = useRoute()

const MAX_PER_PAGE = 42
const MAX_GAP_DAYS = 5

const MAX_EXTRA = {
  children: MAX_PER_PAGE + 1,
  education: MAX_PER_PAGE,
  eligibilities: MAX_PER_PAGE,
  experiences: MAX_PER_PAGE,
  volunteerings: MAX_PER_PAGE,
  interventions: MAX_PER_PAGE,
  otherInfo: MAX_PER_PAGE,
  spouseDetails: MAX_PER_PAGE,
}

const MAX_MAIN = {
  children: 12,
  education: 5,
  eligibilities: 10,
  experiences: 28,
  volunteerings: 7,
  trainings: 21,
  otherInfo: 7,
  references: 3,
  skills: 7,
  nonAcademic: 7,
  organizations: 7,
}

// Define education order mapping
const educationOrderMap = {
  ELEMENTARY: 1,
  SECONDARY: 2,
  VOCATIONAL: 3,
  COLLEGE: 4,
  'GRADUATE STUDIES': 5,
}

const user = computed(() => pdsStore.currentPds)

const SURNAME_EXT_REGEX = /[,\s]+((?:JR\.?|SR\.?)(?:\s+(?:I{1,3}|IV|V))?|(?:II|III|IV|V))$/i

function splitSurnameAndExt(raw) {
  const name = String(raw ?? '').trim()
  const match = name.match(SURNAME_EXT_REGEX)
  if (!match) return { surname: name, ext: '' }
  return {
    surname: name.slice(0, match.index).replace(/[\s,]+$/, ''),
    ext: match[1].trim().toUpperCase(),
  }
}

const parsedSurname = computed(() => splitSurnameAndExt(user.value?.surname))

const pages = computed(() => {
  const defaultPages = ['1', '2', '3', '4']

  const extraItems = {
    children: children.value[1],
    education: processedEducation.value.extra,
    eligibilities: eligibilities.value[1],
    experiences: mergedExperiences.value.slice(MAX_MAIN.experiences),
    volunteerings: volunteerings.value[1],
    trainings: trainings.value[1],
  }
  Object.entries(extraItems).forEach(([key, value]) => {
    if (!value || !value.length) return
    defaultPages.push(key)
  })

  return defaultPages
})

const idImageUrl = computed(() => {
  return user.value.profile_pic ? `${API_BASE_URL}/Pics/${user.value.profile_pic}` : null
})

const children = computed(() => {
  return splitArray(
    (user.value?.children || []).slice().sort((a, b) => {
      return new Date(b.birthdate) - new Date(a.birthdate)
    }),
    MAX_MAIN.children,
  )
})

const eligibilities = computed(() => {
  return splitArray(
    (user.value?.civil_service || []).slice().sort((a, b) => {
      return new Date(a.dates) - new Date(b.dates)
    }),
    MAX_MAIN.eligibilities,
  )
})

const volunteerings = computed(() => {
  const reversed = (user.value?.ngo || []).slice().sort((a, b) => {
    return new Date(b.date_from) - new Date(a.date_from)
  })
  return splitArray(reversed, MAX_MAIN.volunteerings)
})

const trainings = computed(() => {
  const withDates = (user.value?.trainings || [])
    .filter(({ date_from }) => {
      return date_from !== '' && !isNaN(Date.parse(date_from))
    })
    .sort((a, b) => new Date(b.date_from) - new Date(a.date_from))

  const withoutDates = (user.value?.trainings || []).filter(({ date_from }) => {
    return date_from === '' || isNaN(Date.parse(date_from))
  })

  return splitArray([...withDates, ...withoutDates], MAX_MAIN.trainings)
})

const mergedExperiences = computed(() => {
  // --- Local date parser (returns a Date or null) ---
  const parseDate = (input) => {
    if (!input) return null
    const raw = String(input).trim()
    if (!raw || raw.toLowerCase().includes('current')) return null

    // MM/DD/YYYY or M/D/YYYY
    const mdy = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(raw)
    if (mdy) {
      const month = Number(mdy[1])
      const day = Number(mdy[2])
      const year = Number(mdy[3])
      if (month < 1 || month > 12 || day < 1 || day > 31) return null
      const d = new Date(year, month - 1, day)
      if (d.getFullYear() !== year || d.getMonth() + 1 !== month || d.getDate() !== day) {
        return null
      }
      return d
    }

    // YYYY-MM-DD
    const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(raw)
    if (iso) {
      const year = Number(iso[1])
      const month = Number(iso[2])
      const day = Number(iso[3])
      const d = new Date(year, month - 1, day)
      if (d.getFullYear() !== year || d.getMonth() + 1 !== month || d.getDate() !== day) {
        return null
      }
      return d
    }

    // Fallback
    const fb = new Date(raw)
    return isNaN(fb.getTime()) ? null : fb
  }

  // --- Timestamp helper for sorting (CURRENT = +Infinity, invalid = -Infinity) ---
  const timeForSort = (input) => {
    if (!input) return -Infinity
    const raw = String(input).trim()
    if (raw.toLowerCase().includes('current')) return Infinity
    const d = parseDate(raw)
    return d ? d.getTime() : -Infinity
  }

  // --- Sort ascending by start date ---
  const source = [...(user.value?.experience || [])].sort(
    (a, b) => timeForSort(a.wfrom) - timeForSort(b.wfrom),
  )

  const merged = []

  source.forEach((item) => {
    const last = merged[merged.length - 1]

    const samePositionCompany =
      last &&
      String(last.wposition).trim() === String(item.wposition).trim() &&
      String(last.wcompany).trim() === String(item.wcompany).trim() &&
      String(last.status || '')
        .trim()
        .toLowerCase() ===
        String(item.status || '')
          .trim()
          .toLowerCase()

    let withinGap = false

    if (samePositionCompany) {
      const lastIsCurrent = String(last.wto || '')
        .toLowerCase()
        .includes('current')

      const lastTo = parseDate(last.wto)
      const itemFrom = parseDate(item.wfrom)

      if (!lastIsCurrent && lastTo && itemFrom) {
        const MS_PER_DAY = 1000 * 60 * 60 * 24
        const gap = Math.round((itemFrom - lastTo) / MS_PER_DAY)

        // ✅ Require a real, non-negative gap within the threshold
        withinGap = Number.isFinite(gap) && gap >= 0 && gap <= MAX_GAP_DAYS
      } else if (lastIsCurrent && itemFrom) {
        // Last entry is still ongoing — only merge if the new item
        // starts on/after the ongoing entry's start
        const lastFrom = parseDate(last.wfrom)
        withinGap = lastFrom ? itemFrom.getTime() >= lastFrom.getTime() : true
      } else {
        withinGap = false
      }
    }

    // Not mergeable → push as-is
    if (!samePositionCompany || !withinGap) {
      merged.push({ ...item })
      return
    }

    // --- Merge into `last` ---

    // Earliest start
    const lastFrom = parseDate(last.wfrom)
    const itemFrom = parseDate(item.wfrom)
    if (itemFrom && lastFrom && itemFrom < lastFrom) {
      last.wfrom = item.wfrom
    }

    // Latest end (CURRENT wins)
    const lastIsCurrent = String(last.wto || '')
      .toLowerCase()
      .includes('current')
    const itemIsCurrent = String(item.wto || '')
      .toLowerCase()
      .includes('current')

    if (itemIsCurrent) {
      last.wto = item.wto
    } else if (!lastIsCurrent) {
      const lastTo = parseDate(last.wto)
      const itemTo = parseDate(item.wto)
      if (itemTo && lastTo && itemTo > lastTo) {
        last.wto = item.wto
      }
    }

    // Highest grade
    if (isHigherGrade(item.wgrade, last.wgrade)) {
      last.wgrade = item.wgrade
    }

    // Highest salary
    const lastSal = parseFloat(last.wsalary) || 0
    const itemSal = parseFloat(item.wsalary) || 0
    if (itemSal > lastSal) {
      last.wsalary = item.wsalary
    }
  })

  return merged.reverse()
})

const skills = computed(() => {
  return splitArray(user.value?.skills_list || [], MAX_MAIN.skills)
})
const nonAcademic = computed(() => {
  return splitArray(user.value?.non_academic || [], MAX_MAIN.nonAcademic)
})
const organizations = computed(() => {
  return splitArray(user.value?.organization || [], MAX_MAIN.organizations)
})

const references = computed(() => {
  return (user.value?.references || []).map(({ name, address, tel_no }) => ({
    name,
    address,
    tel_no,
  }))
})

const processedEducation = computed(() => {
  const allEducation = user.value?.education || []

  const { latest, extra } = getLatestForEachLevel(allEducation)

  const mainEducation = []

  Object.keys(educationOrderMap).forEach((level) => {
    if (latest[level]) {
      mainEducation.push(latest[level])
    }
  })

  return {
    main: mainEducation,
    extra: extra.sort((a, b) => {
      const attendedA = String(a?.date_attended ?? '')
      const attendedB = String(b?.date_attended ?? '')
      const yearA = parseInt(attendedA.split(' - ')[1] || attendedA.slice(-4) || '0')
      const yearB = parseInt(attendedB.split(' - ')[1] || attendedB.slice(-4) || '0')
      return yearB - yearA
    }),
  }
})

const mainChildren = computed(() => children.value[0] || [])
const extraChildren = computed(() => children.value[1] || [])
const mainEligibilities = computed(() => eligibilities.value[0] || [])
const extraEligibilities = computed(() => eligibilities.value[1] || [])
const mainVolunteerings = computed(() => volunteerings.value[0] || [])
const extraVolunteerings = computed(() => volunteerings.value[1] || [])
const mainInterventions = computed(() => trainings.value[0] || [])
const extraInterventions = computed(() => trainings.value[1] || [])
// const mainSkills = computed(() => skills.value[0] || [])
const extraSkills = computed(() => skills.value[1] || [])
// const mainNonAcademic = computed(() => nonAcademic.value[0] || [])
const extraNonAcademic = computed(() => nonAcademic.value[1] || [])
// const mainOrganizations = computed(() => organizations.value[0] || [])
const extraOrganizations = computed(() => organizations.value[1] || [])
// const mainSpouseDetails = computed(() => user.value?.spouseDetails?.[0] || [])
const extraSpouseDetails = computed(() => user.value?.spouseDetails?.[1] || [])

const getEducationForLevel = (level) => {
  const lookupLevel = level === 'VOCATIONAL/TRADE SCHOOL' ? 'VOCATIONAL' : level

  // For GRADUATE STUDIES, also look for MASTERAL (since MASTERAL is normalized to GRADUATE STUDIES)
  if (lookupLevel === 'GRADUATE STUDIES') {
    const item = processedEducation.value.main.find(
      (item) =>
        item.education === 'GRADUATE STUDIES' ||
        item.education === 'MASTERAL' ||
        item.education === 'DOCTORATE' ||
        item.education === 'GRADUATE SCHOOL',
    )
    return item || null
  }

  const item = processedEducation.value.main.find((item) => item.education === lookupLevel)
  return item || null
}

function formatDegree(degree) {
  if (degree === 'ELEMENTARY LEVEL') return 'PRIMARY EDUCATION'
  if (degree === 'SECONDARY LEVEL') return 'HIGH SCHOOL'
  return degree
}

// Normalize MASTERAL to GRADUATE STUDIES for grouping
const normalizeEducationLevel = (level) => (level === 'MASTERAL' ? 'GRADUATE STUDIES' : level)

// Rank by degree attained with completion priority
function degreeRank(degree = '', graduated = '') {
  const d = String(degree ?? '').toUpperCase()
  const isGraduated = graduated === 'YES'

  // Doctorate COMPLETED → highest
  if (d.includes('DOCTOR') && isGraduated) return 4

  // Master's COMPLETED → second highest
  if (d.includes('MASTER') && isGraduated) return 3

  // Doctorate ONGOING → third (still higher than ongoing Master's)
  if (d.includes('DOCTOR') && !isGraduated) return 2

  // Master's ONGOING → lowest
  if (d.includes('MASTER') && !isGraduated) return 1

  return 0
}

const getLatestForEachLevel = (educationList) => {
  const groupedByLevel = {}

  // Group all education entries by normalized level
  educationList.forEach((item) => {
    const level = normalizeEducationLevel(item.education)
    if (!groupedByLevel[level]) {
      groupedByLevel[level] = []
    }
    groupedByLevel[level].push(item)
  })

  const latestEntries = {}
  const extraEntries = []

  // For each level, find the best entry
  Object.keys(groupedByLevel).forEach((level) => {
    const entries = groupedByLevel[level]

    if (entries.length === 1) {
      latestEntries[level] = entries[0]
    } else {
      // Sort by: 1) Degree rank with completion, 2) Year
      const sorted = entries.sort((a, b) => {
        const rankDiff = degreeRank(b.degree, b.graduated) - degreeRank(a.degree, a.graduated)
        if (rankDiff !== 0) return rankDiff

        const attendedA = String(a?.date_attended ?? '')
        const attendedB = String(b?.date_attended ?? '')
        const yearA = parseInt(attendedA.split(' - ')[1] || attendedA.slice(-4) || '0')
        const yearB = parseInt(attendedB.split(' - ')[1] || attendedB.slice(-4) || '0')
        return yearB - yearA
      })

      latestEntries[level] = sorted[0]
      sorted.slice(1).forEach((item) => {
        extraEntries.push(item)
      })
    }
  })

  return {
    latest: latestEntries,
    extra: extraEntries,
  }
}

function parseGrade(gradeStr) {
  if (!gradeStr) return { sg: -Infinity, step: -Infinity }
  const [sg, step] = gradeStr.split('-').map((n) => parseFloat(n))
  return {
    sg: isNaN(sg) ? -Infinity : sg,
    step: isNaN(step) ? -Infinity : step,
  }
}

function isHigherGrade(gradeA, gradeB) {
  const a = parseGrade(gradeA)
  const b = parseGrade(gradeB)
  if (a.sg !== b.sg) return a.sg > b.sg
  return a.step > b.step
}

function extractExtensions() {
  const { surname, spouse_surname, father_name } = user.value || {}

  if (surname && surname.includes(',')) {
    ;[user.value.surname, user.value.name_ext] = surname.split(',')
  }

  if (spouse_surname && spouse_surname.includes(',')) {
    ;[user.value.spouse_surname, user.value.sur_ext] = spouse_surname.split(',')
  }

  if (father_name && father_name.includes(',')) {
    ;[user.value.father_name, user.value.father_name_ext] = father_name.split(',')
  }
}

function formatMoney(number) {
  if (number === null || number === undefined || number === '') return ''
  const parsed = Number(String(number).replace(/,/g, ''))
  if (Number.isNaN(parsed)) return String(number)
  const formatter = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return formatter.format(parsed)
}

function measure(text, len = 120, otherlen = 140) {
  const str = String(text ?? '')
  if (!str) return '8'
  if (str.length > otherlen) return '6.5'
  if (str.length > len) return '7'
  return '8'
}

function measureType(text) {
  const str = String(text ?? '')
  if (!str) return '4'
  const len = str.length

  if (len > 25) return '4'
  if (len > 18) return '5'
  if (len > 12) return '7'
  if (len > 8) return '8'
  return '11'
}

const emit = defineEmits(['loaded'])

onMounted(async () => {
  if (!props.skipFetch) {
    const pendingId = localStorage.getItem('print_pds_id')
    if (pendingId && pendingId !== 'null' && pendingId !== 'undefined') {
      sessionStorage.setItem('print_pds_id', pendingId)
      localStorage.removeItem('print_pds_id')
    }

    const targetId = props.recordId || sessionStorage.getItem('print_pds_id')
    if (
      targetId &&
      targetId !== 'null' &&
      targetId !== 'undefined' &&
      String(pdsStore.currentPds?.id) !== String(targetId)
    ) {
      await pdsStore.fetchRecord(targetId)
    }
  }

  extractExtensions()
  await nextTick()
  emit('loaded')
})
</script>

<style scoped>
div {
  font-size: xx-small;

  span {
    font-size: xx-small;
  }
}

#contentPersonalData {
  font-family: 'Avenir', Helvetica, Arial, sans-serif;
  width: 100%;
  aspect-ratio: 1/1.52;
}

td {
  padding: 0 !important;
  margin: 0 !important;
  min-height: 18px !important;
}

.border-black {
  border: thin solid black;
}

.border-black-x {
  border-left: thin solid black;
  border-right: thin solid black;
}

.border-black-y {
  border-top: thin solid black;
  border-bottom: thin solid black;
}

.label-max-width {
  min-width: 150px;
}

.label-max-height {
  height: 25.8px;
  max-height: 25.8px;
}

.f-field {
  font-size: x-small;
}

.f-multiline {
  line-height: 86%;
}

.page-cv .label-max-height {
  height: 26.4px;
  max-height: 26.4px;
}
</style>
