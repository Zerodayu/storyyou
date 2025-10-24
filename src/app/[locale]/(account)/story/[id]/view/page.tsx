'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

import { StoryPDF } from '@/components/story-pdf'; // Adjust the import path as necessary
import { Button } from '@/components/ui/button';
import { FlipBookView } from '@/features/gallery/components/gallery-view';
import CopyLinkButton from '@/features/story/components/copy-link-buttion';
import { StoryWithPages } from '@/features/story/controllers/get-story';
import { storyService } from '@/libs/api-service';
import { PDFDownloadLink } from '@react-pdf/renderer';

export default function StoryViewPage() {
  const params = useParams();
  const routeId = typeof params?.id === 'string' ? params.id : null;
  const [currentStoryId, setCurrentStoryId] = useState<string | null>(routeId);
  console.log('🚗😀😀😀Current story ID:', currentStoryId);
  const [currentStory, setCurrentStory] = useState<StoryWithPages | null>(null);
  const [status, setStatus] = useState<'idle' | 'text_polling' | 'image_polling' | 'image_failed'>('idle');
  const [statusText, setStatusText] = useState('');

  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'generation' | 'view'>('view');

  // Load stories on mount
  useEffect(() => {
    if (!currentStoryId) return;
    setLoading(true);
    const getStoryStatus = async () => {
      const res = await storyService.getStoryStatus(currentStoryId);
      setLoading(false);
      if (res.data.status !== 'image_complete') setMode('generation');
      const storyData = await storyService.getStory(currentStoryId);
      console.log('❤️❤️❤️', storyData.data.story);
      setCurrentStory(storyData.data.story);
    };
    getStoryStatus();
  }, [currentStoryId]);

  // poll for text status
  useEffect(() => {
    if (!currentStoryId) return;
    if (mode === 'view') return;

    let interval: NodeJS.Timeout | null = null;

    const pollStoryStatus = async () => {
      try {
        const res = await storyService.getStoryStatus(currentStoryId);
        const data = res.data;
        console.log('🚗Fetched story:', data);

        if (status === 'text_polling' && data.status === 'text_complete') {
          console.log('🚗 Text complete, starting image generation...');
          await storyService.generateImages(currentStoryId);

          setStatusText('Din historimodel genererer dine historieillustrationer ...');
          setStatus('image_polling');
        } else if (
          (status === 'text_polling' && data.status === 'image_complete') ||
          (status === 'text_polling' && data.status === 'image_incomplete')
        ) {
          setStatusText('Din historimodel genererer dine historieillustrationer ...');
          setStatus('image_polling');
        }

        if (status === 'image_polling') {
          if (data.status === 'image_complete') {
            clearInterval(interval!);
            const res = await storyService.getStory(currentStoryId);
            setStatusText('Tillykke, din historie er klar!');
            setCurrentStory(res.data.story);
            console.log('🚗 Image generation complete. Generating book...');
            // storyService.generateBook(currentStoryId);
            setStatus('idle');
            setMode('view');
          } else if (data.status === 'image_incomplete') {
            console.log('🚗 Image generation failed. Retrying...');
            await storyService.generateImages(currentStoryId); // Retry image generation
          }
        }
      } catch (error) {
        console.error('🚗 Error in polling:', error);
        setStatus('idle');
        if (interval) clearInterval(interval);
      }
    };

    // Start polling based on status
    if (status === 'text_polling' || status === 'image_polling') {
      interval = setInterval(pollStoryStatus, 3000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [currentStoryId, status, mode]);

  const setVisible = async () => {
    setLoading(true);
    if (currentStory) {
      const newStoryResult = await storyService.setVisible({
        storyId: currentStory.id,
        visible: currentStory.is_public ? false : true,
      });
      const newStoryWithPageResult = await storyService.getStory(newStoryResult.data.story.id);
      setCurrentStory(newStoryWithPageResult.data.story);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (currentStoryId) {
      setStatus('text_polling');
      setStatusText('Din historimodel genererer din historie ...');
    }
  }, [currentStoryId]);

  if (loading) return <div>Indlæser din historie...</div>;
  else if (mode === 'generation')
    return (
      <div className='mx-auto max-w-4xl p-4'>
        {status !== 'idle' && <div>Din historie genereres, vent venligst et øjeblik</div>}
        <div>{statusText}</div>

        {currentStory && (
          <div>
            <h2 className='mb-2 text-xl font-semibold'>{currentStory.story_name}</h2>
            <p className='mb-4 text-sm italic text-gray-600'>Status: {currentStory.story_status}</p>
          </div>
        )}
      </div>
    );
  else if (currentStory)
    return (
      <div>
        <div className='flex justify-end'>
          <Button
            disabled={loading}
            onClick={setVisible}
            className='mr-4 rounded-lg bg-blue-400 px-4 py-2 text-white hover:bg-blue-600'
          >
            {currentStory.is_public ? 'sæt privat' : 'Gør offentlig'}
          </Button>
          {currentStory.is_public && <CopyLinkButton id={currentStory.id} />}
          <PDFDownloadLink
            document={<StoryPDF story={currentStory} />}
            fileName={`${currentStory.story_name || 'story'}.pdf`}
            className='rounded-lg bg-blue-400 px-4 py-2 text-white hover:bg-blue-600'
          >
            Udskriv
            {/* <img src='/download.png' alt='download' className='ml-2 inline-block h-6 w-6' /> */}
          </PDFDownloadLink>
        </div>
        <FlipBookView storyWithPage={currentStory} />
      </div>
    );
  else return <div>Kan ikke finde historien</div>;

  // return (
  //   <div className='mx-auto max-w-4xl p-4'>
  //     {status !== 'idle' && <div>Your story is on generation, please wait for a while</div>}
  //     <div>{statusText}</div>

  //     {currentStory && (
  //       <div>
  //         <h2 className='mb-2 text-xl font-semibold'>{currentStory.story_name}</h2>
  //         <p className='mb-4 text-sm italic text-gray-600'>Status: {currentStory.story_status}</p>

  //         {/* PDF Preview */}
  //         {/* <div className='mb-6'>
  //           <PDFViewer width='100%' height='1200'>
  //             <StoryPDF story={currentStory} />
  //           </PDFViewer>
  //         </div> */}

  //         <PDFDownloadLink
  //           document={<StoryPDF story={currentStory} />}
  //           fileName={`${currentStory.story_name || 'story'}.pdf`}
  //           className='rounded rounded-full bg-purple-500 px-4 py-2 text-white hover:bg-purple-600'
  //         >
  //           Donwload PDF
  //           <img src='/download.png' alt='download' className='ml-2 inline-block h-6 w-6' />
  //         </PDFDownloadLink>

  //       </div>
  //     )}
  //   </div>
  // );
}
