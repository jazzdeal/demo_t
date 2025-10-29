import { useState, useEffect } from 'react';
import { Droppable, Draggable, DragDropContext } from 'react-beautiful-dnd';

import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import TableRow from '@mui/material/TableRow';
import { Stack, Container } from '@mui/system';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import { Dialog, Typography } from '@mui/material';

import { reorder } from 'src/utils/function';

import Iconify from 'src/components/iconify';
import Scrollbar from 'src/components/scrollbar';

export const TableModal = ({ open, onClose, defaultRule, tableColumn = [], updateRule }) => {
  const [columnList, setColumList] = useState([]);

  useEffect(() => {
    setColumList(tableColumn?.filter((item) => item?.enabled));
  }, [tableColumn]);

  const getItemStyle = ({ theme, isDragging }) => {
    const table = document.querySelector('.signature-table');
    const tableHeader = table?.querySelector('thead');
    const tableBody = table?.querySelector('tbody');
    const theads = tableHeader?.querySelectorAll('th');
    const tr = tableBody?.querySelector('tr');
    const trStyle = {};
    theads?.forEach((th, index) => {
      trStyle[`& td:nth-of-type(${index + 1})`] = {
        width: th.clientWidth ? `${th.clientWidth}px` : 'auto',
      };
    });
    if (isDragging) table?.style.setProperty('margin-bottom', `${tr?.clientHeight}px`);
    else table?.style.removeProperty('margin-bottom');
    return {
      ...(isDragging
        ? {
            borderRadius: `${theme.shape.borderRadius}px`,
            background: theme.palette.background.paper,
            ...trStyle,
          }
        : {}),
    };
  };

  const setDefault = () => {
    setColumList(defaultRule?.filter((rule) => rule?.enabled));
  };

  const handleUpdateRule = () => {
    const rule = columnList?.map((item, index) => ({
      id: item?.id,
      enabled: item?.enabled,
      order: index,
    }));
    updateRule(rule);
    onClose();
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;
    const newTableData = reorder(columnList, result.source.index, result.destination.index);
    setColumList(newTableData);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <Stack mt={2} py={3} direction="row" justifyContent="center">
        <Typography variant="h5">Table Column Setting</Typography>
      </Stack>
      <Container maxWidth="sm" sx={{ overflowY: 'hidden' }}>
        <Stack direction="column" spacing={3} pb={3}>
          <Table className="signature-table" sx={{}}>
            <TableHead sx={{ position: 'sticky', top: 0 }}>
              <TableRow>
                <TableCell>Name</TableCell>
              </TableRow>
            </TableHead>
            <Scrollbar sx={{ maxHeight: '500px' }}>
              <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="droppable">
                  {({ innerRef }) => (
                    <Box component={TableBody} ref={innerRef}>
                      {columnList?.map((row, index) => (
                        <Draggable
                          key={`signature-row-${index}`}
                          draggableId={`signature-row-${index}`}
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <Box
                              component={TableRow}
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              sx={(theme) =>
                                getItemStyle({
                                  theme,
                                  isDragging: snapshot.isDragging,
                                })
                              }
                            >
                              <TableCell sx={{ width: 350 }}>
                                <Stack direction="row" gap={1}>
                                  <Iconify icon="material-symbols:drag-indicator" />
                                  <Typography>{row.label}</Typography>
                                </Stack>
                              </TableCell>
                            </Box>
                          )}
                        </Draggable>
                      ))}
                    </Box>
                  )}
                </Droppable>
              </DragDropContext>
            </Scrollbar>
          </Table>
        </Stack>
      </Container>
      <Stack direction="row" justifyContent="end" px={5} py={3} gap={2}>
        <Button variant="outlined" onClick={setDefault}>
          Default
        </Button>
        <Button onClick={handleUpdateRule} variant="contained">
          Update
        </Button>
      </Stack>
    </Dialog>
  );
};
