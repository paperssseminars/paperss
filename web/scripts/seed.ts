import { getPayload } from 'payload'
import config from '../src/payload.config'
import { DateTime } from 'luxon'
import { zone } from '../src/schedule'
import { rich } from '../src/cms/paragraph'

const archive = [
  [
    'Spring 2026',
    '2026-05-12',
    'David Sánchez García',
    'When External Threats Fail to Unite: Affective Polarization in Germany and the Netherlands in the Wake of Russia’s Invasion of Ukraine',
    'UC3M',
  ],
  [
    'Spring 2026',
    '2026-05-05',
    'Abdelkarim Laglil Herradi',
    'Migrant Responses to Local Political Hostility: A Longitudinal Analysis of Opting-Out and Voicing-Out Strategies',
    'UC3M',
  ],
  [
    'Spring 2026',
    '2026-04-28',
    'Aitor García Aguirre',
    'Women’s Employment and Family Trajectories Shape Health Unequally in Later Life Across Welfare Regimes',
    'IEGD–CSIC / UC3M',
  ],
  [
    'Fall 2025',
    '2025-12-10',
    'Berta Caihuelas Navajas',
    'Exploring the Relationship Between Macro-Economic Factors and the Class Gap in Turnout',
    'UC3M',
  ],
  [
    'Fall 2025',
    '2025-11-18',
    'Yohei Yoshizawa',
    'Inequality of Opportunity in Educational Attainment',
  ],
  [
    'Spring 2025',
    '2025-05-13',
    'Jaime Bordel',
    'Electoral Reforms in Authoritarian Regimes',
    'UAB',
  ],
  [
    'Fall 2024',
    '2024-11-05',
    'Daniel Urquijo',
    'Paths Into Dixie: Why Discrimination Became Law in the American South',
    'European University Institute',
  ],
]
const cms = await getPayload({ config })
try {
  if (!(await cms.findGlobal({ overrideAccess: true, slug: 'settings' })).email)
    await cms.updateGlobal({
      overrideAccess: true,
      slug: 'settings',
      data: {
        email: 'paperss.seminars@gmail.com',
        about:
          'PAPERSS was founded in 2024 by PhD students at Universidad Carlos III de Madrid (UC3M).',
        venue: 'Building 18, Calle Madrid 135, Getafe, Madrid',
        attendance:
          'The UC3M community is welcome. External visitors can email the organisers to request attendance.',
      },
    })
  if (!(await cms.findGlobal({ overrideAccess: true, slug: 'call' })).title)
    await cms.updateGlobal({
      overrideAccess: true,
      slug: 'call',
      data: {
        title: 'Call for Papers 2026/27',
        open: true,
        description: rich(
          'We take a broad view of social science research, with a particular focus on political science and sociology, the main disciplines in our department. We mostly discuss quantitative work, but we also appreciate qualitative research.',
          'We welcome submissions on a broad range of topics, such as:',
          [
            'Political behaviour',
            '(Historical) political economy',
            'Comparative politics',
            'Gender studies',
            'Social stratification',
            'Sociology of education',
            'Applied economics',
          ],
          'We also consider proposals on other topics.',
          'Seminars run from October to May. Speakers have about 40 minutes to present, followed by discussion. We review proposals throughout the year. Late proposals may be considered for the next academic year.',
        ),
        requirements: rich(
          'We welcome predoctoral and postdoctoral researchers from the international academic community, and particularly encourage early-career scholars with links to Spain to apply. We give priority to PhD students from UC3M and other universities.',
          'Submit a provisional title and a 500–700 word abstract. List any co-authors and tell us when and how you would like to present.',
        ),
        deadlines: [
          { label: 'Fall', day: '2026-09-10' },
          { label: 'Winter', day: '2027-01-10' },
          { label: 'Spring', day: '2027-03-19' },
        ],
      },
    })
  if (!(await cms.count({ overrideAccess: true, collection: 'seminars' })).totalDocs) {
    for (const [period, day, speaker, title, affiliation] of archive)
      await cms.create({
        overrideAccess: true,
        collection: 'seminars',
        data: { period, day, speaker, title, affiliation, historical: true, _status: 'published' },
      })
    await cms.create({
      overrideAccess: true,
      collection: 'seminars',
      data: {
        title: '[Demo] How neighbourhoods shape participation',
        speaker: 'Alex Example',
        affiliation: 'Example University',
        bio: 'Alex studies political participation in cities.',
        photo: '/demo.svg',
        position: 'PhD student',
        day: DateTime.now().setZone(zone).plus({ days: 14 }).toISODate()!,
        period: 'Demo programme',
        start: '12:30',
        end: '13:45',
        venue: 'Demo room',
        online: 'https://example.org/meeting',
        abstract: 'A fictional example for testing the seminar programme.',
        _status: 'published',
      },
    })
  }
  if (!(await cms.count({ overrideAccess: true, collection: 'members' })).totalDocs) {
    await cms.create({
      overrideAccess: true,
      collection: 'members',
      data: { name: 'Demo organiser', status: 'Active' },
    })
    await cms.create({
      overrideAccess: true,
      collection: 'members',
      data: { name: 'Demo former organiser', status: 'Former', founder: true },
    })
  }
  console.log('Local sample ready.')
} finally {
  await cms.destroy()
}
